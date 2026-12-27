import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { createDemoStore, calculateQuote } from './demo-store.mjs';

const input = (method = 'pickup') => ({
  demo: true, requestId: randomUUID(), customer: { name: 'Тестовый покупатель', phone: '+7 900 000-00-00', email: 'test@example.com' },
  items: [{ id: 903710, quantity: 2, price: 1 }],
  delivery: { method, city: 'Москва', address: 'Тестовая улица, 1', point: 'demo-pvz' },
});

test('server uses canonical variant prices, quantities and delivery tariffs', () => {
  assert.deepEqual(['pickup', 'pvz'].map(method => calculateQuote(input().items, { method }).total), [3900, 4250]);
  assert.throws(() => calculateQuote(input().items, { method: 'courier' }));
  assert.equal(calculateQuote([{ id: 903820, quantity: 2 }], { method: 'pvz' }).total, 6950);
  assert.equal(calculateQuote([{ id: 9044, quantity: 1 }, { id: 904400, quantity: 1 }], { method: 'pickup' }).items.length, 1);
});

test('invalid, made-to-order and certificate items cannot be purchased', () => {
  for (const items of [[], [{ id: 1, quantity: 1 }], [{ id: 903710, quantity: -1 }], [{ id: 903710, quantity: 1.5 }], [{ id: 903710, quantity: 11 }], [{ id: 903830, quantity: 1 }], [{ id: 9054, quantity: 1 }], [{ id: 9044, quantity: 6 }, { id: 904400, quantity: 6 }]]) {
    assert.throws(() => calculateQuote(items, { method: 'pickup' }));
  }
  assert.throws(() => calculateQuote(input().items, { method: 'unknown' }));
});

test('customer and shipping details are validated and stale hidden fields discarded', () => {
  const store = createDemoStore(':memory:');
  try {
    const invalid = [
      { ...input(), demo: false }, { ...input(), requestId: '' },
      { ...input(), customer: { name: 'X', phone: '123' } },
      { ...input('pvz'), paymentMethod: 'on_receipt' },
      { ...input('pvz'), delivery: { method: 'pvz', city: 'Москва', point: 'real-pvz' } },
      { ...input('courier'), delivery: { method: 'courier', city: '', address: '' } },
    ];
    for (const value of invalid) assert.throws(() => store.create(value));
    assert.equal(store.list().length, 0);
    const order = store.create(input());
    assert.deepEqual(order.delivery, { method: 'pickup', city: '', address: '', point: '', pointName: '' });
    assert.equal('email' in order.customer, false);
    const point = store.create({ ...input('pvz'), delivery: { method: 'pvz', point: 'demo-spb-1', city: 'Подменённый город', address: 'Подменённый адрес' } });
    assert.equal(point.delivery.city, 'Санкт-Петербург');
    assert.match(point.delivery.address, /Московского вокзала/);
  } finally { store.close(); }
});

test('retries reuse one order, payment retries work, and paid total cannot be changed', () => {
  const store = createDemoStore(':memory:');
  try {
    const payload = input('pvz'); const order = store.create(payload);
    assert.equal(store.create(payload).id, order.id);
    assert.equal(store.list().length, 1);
    assert.throws(() => store.advance(order.id, 'shipped'));
    assert.equal(store.pay(order.id, 'failure').status, 'payment_failed');
    assert.equal(store.pay(order.id, 'success').paymentStatus, 'paid');
    const paid = store.pay(order.id, 'success');
    assert.equal(paid.history.length, 3);
    assert.equal(paid.total, 4250);
    assert.throws(() => store.pay(order.id, 'failure'));
    assert.throws(() => store.advance(order.id, 'delivered'));
    store.advance(order.id, 'packed');
    assert.throws(() => store.advance(order.id, 'shipped'));
    const shipment = store.shipment(order.id).shipment;
    assert.equal(store.shipment(order.id).shipment.number, shipment.number);
    store.advance(order.id, 'shipped');
    assert.equal(store.advance(order.id, 'delivered').status, 'delivered');
  } finally { store.close(); }
});

test('pickup skips shipment; self-service cancellation is disabled', () => {
  const store = createDemoStore(':memory:');
  try {
    const pickup = store.create(input()); store.pay(pickup.id, 'success'); store.advance(pickup.id, 'packed');
    assert.throws(() => store.advance(pickup.id, 'shipped'));
    assert.equal(store.advance(pickup.id, 'delivered').status, 'delivered');
    const pending = store.create(input());
    assert.throws(() => store.pay(pending.id, 'cancel'));
    assert.equal(store.get(pending.id).status, 'awaiting_payment');
    assert.throws(() => store.advance(pending.id, 'packed'));
  } finally { store.close(); }
});

test('orders survive reopening the test database', () => {
  const directory = mkdtempSync(join(tmpdir(), 'chianti-demo-'));
  try {
    let store = createDemoStore(join(directory, 'orders.sqlite'));
    const order = store.create(input('pvz')); store.close();
    store = createDemoStore(join(directory, 'orders.sqlite'));
    assert.equal(store.get(order.id).total, 4250); store.close();
  } finally { rmSync(directory, { recursive: true }); }
});

test('frozen demo catalogue matches existing fallback products', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const source = app.match(/const fallbackProducts: CatalogProduct\[\] = (\[[\s\S]*?\n\]);/)[1];
  const catalog = JSON.parse(readFileSync(new URL('./demo-catalog.json', import.meta.url), 'utf8'));
  assert.equal(JSON.stringify(vm.runInNewContext(source)), JSON.stringify(catalog));
});
