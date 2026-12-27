import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createCloudDemoHandler } from './demo-cloud-handler.mjs';
import { createCloudDemoStore } from './demo-cloud-store.mjs';
import { createDemoProxy } from './demo-proxy.mjs';

function memoryBlobs() {
  const entries = new Map(); let version = 0;
  return {
    async getWithMetadata(key) { return structuredClone(entries.get(key) ?? null); },
    async setJSON(key, data, options) {
      const current = entries.get(key);
      if (options.onlyIfNew && current || options.onlyIfMatch && current?.etag !== options.onlyIfMatch) return { modified: false };
      const etag = `"${++version}"`;
      entries.set(key, { data: structuredClone(data), etag, metadata: {} });
      return { modified: true, etag };
    },
  };
}
const payload = (method = 'pickup') => ({ demo: true, requestId: randomUUID(), customer: { name: 'Тестовый покупатель', phone: '+7 900 000-00-00' }, items: [{ id: 903710, quantity: 2, price: 1 }], delivery: { method, city: 'Москва', address: 'Тестовая улица, 1', point: 'demo-pvz' } });
const request = (path, token, data) => new Request(`https://preview.example/api/demo${path}`, { method: data === undefined ? 'GET' : 'POST', headers: { ...(token ? { 'X-Demo-Session': token } : {}), ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: data === undefined ? undefined : JSON.stringify(data) });

test('hosted order workflow uses server totals, persists, and retries payment', async () => {
  const blobs = memoryBlobs(); const token = randomUUID();
  const handler = createCloudDemoHandler({ enabled: true, getBlobs: () => blobs });
  const input = payload('pvz');
  const order = await (await handler(request('/orders', token, input))).json();
  assert.equal(order.total, 4250);
  assert.equal((await (await handler(request('/orders', token, input))).json()).id, order.id);
  await handler(request(`/orders/${order.id}/payment`, token, { outcome: 'failure' }));
  const paid = await (await handler(request(`/orders/${order.id}/payment`, token, { outcome: 'success' }))).json();
  assert.equal(paid.paymentStatus, 'paid');
  await handler(request(`/orders/${order.id}/shipment`, token, {}));
  for (const status of ['packed', 'shipped', 'delivered']) assert.equal((await handler(request(`/orders/${order.id}/status`, token, { status }))).status, 200);
  const secondInvocation = createCloudDemoHandler({ enabled: true, getBlobs: () => blobs });
  assert.equal((await (await secondInvocation(request(`/orders/${order.id}`, token))).json()).status, 'delivered');
  assert.equal((await (await handler(request('/orders', token))).json()).length, 1);
});

test('visitors cannot list, read or modify another visitor’s orders', async () => {
  const blobs = memoryBlobs(); const owner = randomUUID(); const stranger = randomUUID();
  const handler = createCloudDemoHandler({ enabled: true, getBlobs: () => blobs });
  const order = await (await handler(request('/orders', owner, payload()))).json();
  assert.equal((await handler(request('/orders', null))).status, 401);
  assert.deepEqual(await (await handler(request('/orders', stranger))).json(), []);
  assert.equal((await handler(request(`/orders/${order.id}`, stranger))).status, 404);
  assert.equal((await handler(request(`/orders/${order.id}/payment`, stranger, { outcome: 'success' }))).status, 404);
  assert.equal((await handler(request(`/orders/${order.id}/status`, stranger, { status: 'packed' }))).status, 404);
});

test('simultaneous purchases and payment retries do not lose updates or create duplicates', async () => {
  const blobs = memoryBlobs(); const token = randomUUID(); const input = payload();
  const store = createCloudDemoStore(blobs, token);
  const duplicates = await Promise.all([store.create(input), store.create(input)]);
  assert.equal(duplicates[0].id, duplicates[1].id);
  await Promise.all([store.create(payload()), store.create(payload())]);
  assert.equal((await store.list()).length, 3);
  await Promise.all([store.pay(duplicates[0].id, 'success'), store.pay(duplicates[0].id, 'success')]);
  assert.equal((await store.get(duplicates[0].id)).history.length, 2);
});

test('demo is disabled in production before any storage access', async () => {
  const handler = createCloudDemoHandler({ enabled: false, getBlobs: () => { throw new Error('Must not initialize'); } });
  const response = await handler(request('/orders', randomUUID(), payload()));
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});

test('hosted API rejects malformed, cross-origin and oversized requests', async () => {
  const handler = createCloudDemoHandler({ enabled: true, getBlobs: () => memoryBlobs() });
  const token = randomUUID();
  for (const [body, expected] of [['null', 400], ['[]', 400], ['{', 400], ['x'.repeat(32769), 413]]) {
    const req = new Request('https://preview.example/api/demo/orders', { method: 'POST', headers: { 'X-Demo-Session': token, 'Content-Type': 'application/json' }, body });
    assert.equal((await handler(req)).status, expected);
  }
  const foreign = request('/orders', token); foreign.headers.set('Origin', 'https://other.example');
  assert.equal((await handler(foreign)).status, 403);
  const wrongType = request('/orders', token, payload()); wrongType.headers.set('Content-Type', 'text/plain');
  assert.equal((await handler(wrongType)).status, 415);
});

test('demo sessions expire and fresh orders can be placed after expiry', async () => {
  let now = Date.now(); const blobs = memoryBlobs(); const store = createCloudDemoStore(blobs, randomUUID(), () => now);
  const order = await store.create(payload());
  now += 8 * 24 * 60 * 60 * 1000;
  assert.deepEqual(await store.list(), []);
  await assert.rejects(store.get(order.id), { status: 404 });
  await store.create(payload());
  assert.equal((await store.list()).length, 1);
});

test('public preview proxy forwards only demo credentials to a fixed upstream', async () => {
  const token = randomUUID(); const input = payload();
  const proxy = createDemoProxy(true, async (url, options) => {
    assert.equal(url, 'https://deploy-preview-1--alina-chianti.netlify.app/api/demo/orders');
    assert.deepEqual(options.headers, { 'X-Demo-Session': token, 'Content-Type': 'application/json' });
    assert.deepEqual(JSON.parse(new TextDecoder().decode(options.body)), input);
    return Response.json({ id: 'test' }, { status: 201 });
  });
  const req = request('/orders', token, input);
  req.headers.set('cookie', 'private=never-forward');
  req.headers.set('authorization', 'never-forward');
  const response = await proxy(req);
  assert.equal(response.status, 201);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});

test('preview proxy rejects production, other origins and oversized requests before forwarding', async () => {
  const send = () => { throw new Error('Must not forward'); };
  const token = randomUUID();
  assert.equal((await createDemoProxy(false, send)(request('/orders', token))).status, 404);
  const proxy = createDemoProxy(true, send);
  const foreign = request('/orders', token); foreign.headers.set('origin', 'https://foreign.example');
  assert.equal((await proxy(foreign)).status, 403);
  assert.equal((await proxy(request('/orders', null))).status, 401);
  const huge = request('/orders', token, { text: 'x'.repeat(33000) });
  assert.equal((await proxy(huge)).status, 413);
});

test('pay-on-pickup order enters work immediately and cash or transfer is confirmed only at handover', async () => {
  for (const method of ['cash', 'transfer']) {
    const store = createCloudDemoStore(memoryBlobs(), randomUUID());
    const order = await store.create({ ...payload(), paymentMethod: 'on_receipt' });
    assert.equal(order.status, 'confirmed');
    assert.equal(order.paymentStatus, 'pending');
    assert.equal(order.notifications.length, 1);
    await assert.rejects(store.pay(order.id, 'success'));
    await assert.rejects(store.collection(order.id, method));
    await store.advance(order.id, 'packed');
    await assert.rejects(store.advance(order.id, 'delivered'));
    await assert.rejects(store.shipment(order.id));
    const collected = await store.collection(order.id, method);
    assert.equal(collected.status, 'delivered');
    assert.equal(collected.paymentStatus, 'paid');
    assert.equal(collected.settlement, method);
    assert.equal((await store.collection(order.id, method)).history.length, collected.history.length);
  }
});

test('deadline extensions persist, are bounded, idempotent and stop after handover', async () => {
  const store = createCloudDemoStore(memoryBlobs(), randomUUID());
  const order = await store.create({ ...payload(), paymentMethod: 'on_receipt' });
  const requestId = randomUUID();
  const extended = await store.deadline(order.id, 3, requestId);
  assert.equal(Date.parse(extended.dispatchBy) - Date.parse(order.dispatchBy), 3 * 86400000);
  assert.equal(extended.notifications.length, 2);
  assert.equal((await store.deadline(order.id, 3, requestId)).deadlineExtensions, 1);
  for (const days of [0, -1, 15, 1.5, '3']) await assert.rejects(store.deadline(order.id, days, randomUUID()));
  await store.advance(order.id, 'packed'); await store.collection(order.id, 'cash');
  await assert.rejects(store.deadline(order.id, 1, randomUUID()));
});

test('shipment and deadline endpoints enforce visitor isolation and payment requirements', async () => {
  const blobs = memoryBlobs(); const token = randomUUID(); const stranger = randomUUID();
  const handler = createCloudDemoHandler({ enabled: true, getBlobs: () => blobs });
  const order = await (await handler(request('/orders', token, payload('pvz')))).json();
  assert.equal((await handler(request(`/orders/${order.id}/shipment`, token, {}))).status, 400);
  await handler(request(`/orders/${order.id}/payment`, token, { outcome: 'success' }));
  for (const endpoint of ['shipment', 'deadline', 'collection']) assert.equal((await handler(request(`/orders/${order.id}/${endpoint}`, stranger, { days: 3, requestId: randomUUID(), method: 'cash' }))).status, 404);
  assert.equal((await handler(request(`/orders/${order.id}/shipment`, token, {}))).status, 200);
  assert.equal((await handler(request(`/orders/${order.id}/deadline`, token, { days: 3, requestId: randomUUID() }))).status, 200);
  assert.equal((await handler(request(`/orders/${order.id}/collection`, token, { method: 'cash' }))).status, 400);
});
