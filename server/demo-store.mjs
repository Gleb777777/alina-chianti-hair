import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createOrder, applyPayment, advanceOrder, prepareShipment, extendDeadline, collectPayment, DemoError } from './demo-domain.mjs';
export { calculateQuote, deliveryPrices, DemoError } from './demo-domain.mjs';

export function createDemoStore(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec('CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, request_id TEXT UNIQUE NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL)');
  const find = id => {
    const row = db.prepare('SELECT payload FROM orders WHERE id = ?').get(id);
    if (!row) throw new DemoError('Тестовый заказ не найден.', 404);
    return JSON.parse(row.payload);
  };
  const save = order => {
    db.prepare('UPDATE orders SET payload = ? WHERE id = ?').run(JSON.stringify(order), order.id);
    return order;
  };
  return {
    close: () => db.close(),
    get: find,
    list: () => db.prepare('SELECT payload FROM orders ORDER BY created_at DESC').all().map(row => JSON.parse(row.payload)),
    create(input) {
      const validated = createOrder(input);
      const existing = db.prepare('SELECT payload FROM orders WHERE request_id = ?').get(input.requestId);
      if (existing) return JSON.parse(existing.payload);
      db.prepare('INSERT INTO orders (id, request_id, payload, created_at) VALUES (?, ?, ?, ?)').run(validated.id, input.requestId, JSON.stringify(validated), validated.createdAt);
      return validated;
    },
    pay: (id, outcome) => save(applyPayment(find(id), outcome)),
    advance: (id, status) => save(advanceOrder(find(id), status)),
    shipment: id => save(prepareShipment(find(id))),
    deadline: (id, days, requestId) => save(extendDeadline(find(id), days, requestId)),
    collection: (id, method) => save(collectPayment(find(id), method)),
  };
}
