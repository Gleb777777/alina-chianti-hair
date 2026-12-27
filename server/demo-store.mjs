import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const products = JSON.parse(readFileSync(new URL('./demo-catalog.json', import.meta.url), 'utf8'));
export const deliveryPrices = { pickup: 0, pvz: 350, courier: 650 };
export class DemoError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
const requireValue = (ok, message) => { if (!ok) throw new DemoError(message); };
const clean = (value, limit = 200) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

function resolveItem(id) {
  for (const product of products) {
    if (product.price.startsWith('от ')) continue;
    const variants = product.volumes?.length ? product.volumes : [null];
    for (const [index, volume] of variants.entries()) {
      const variantId = product.id * 100 + (volume ? (index + 1) * 10 : 0);
      if (id !== variantId && !(id === product.id && index === 0)) continue;
      requireValue(!volume?.label.includes('под заказ'), 'Товары под заказ пока не участвуют в тестовом оформлении. Удалите их из корзины.');
      return {
        id: variantId,
        name: [product.name, volume?.label].filter(Boolean).join(', '),
        unitPrice: volume?.price ?? Number(product.price.replace(/\D/g, '')),
        image: product.image,
      };
    }
  }
  throw new DemoError('Товар недоступен для тестового оформления. Сертификаты пока оформляются через Алину.');
}

export function calculateQuote(items, delivery) {
  requireValue(Array.isArray(items) && items.length > 0 && items.length <= 50, 'Добавьте товары в корзину.');
  requireValue(delivery && Object.hasOwn(deliveryPrices, delivery.method), 'Выберите способ получения.');
  const merged = new Map();
  for (const item of items) {
    requireValue(item && Number.isSafeInteger(item.id) && Number.isSafeInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10, 'Количество каждого товара должно быть от 1 до 10.');
    const canonical = resolveItem(item.id);
    const quantity = (merged.get(canonical.id)?.quantity ?? 0) + item.quantity;
    requireValue(quantity <= 10, 'В тестовом заказе доступно не более 10 штук одного варианта.');
    merged.set(canonical.id, { ...canonical, quantity, lineTotal: canonical.unitPrice * quantity });
  }
  const lines = [...merged.values()];
  const subtotal = lines.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = deliveryPrices[delivery.method];
  return { items: lines, subtotal, shipping, total: subtotal + shipping, currency: 'RUB', demo: true };
}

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
      requireValue(input && input.demo === true, 'Доступен только демонстрационный режим.');
      requireValue(typeof input.requestId === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(input.requestId), 'Обновите страницу и повторите оформление.');
      const existing = db.prepare('SELECT payload FROM orders WHERE request_id = ?').get(input.requestId);
      if (existing) return JSON.parse(existing.payload);
      const customer = { name: clean(input.customer?.name, 100), phone: clean(input.customer?.phone, 30), email: clean(input.customer?.email, 150) };
      requireValue(customer.name.length >= 2, 'Укажите имя получателя.');
      requireValue(/^(?:7|8)\d{10}$/.test(customer.phone.replace(/\D/g, '')), 'Укажите российский номер телефона из 11 цифр.');
      requireValue(!customer.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email), 'Проверьте email.');
      const delivery = { method: input.delivery?.method, city: clean(input.delivery?.city, 100), address: clean(input.delivery?.address), point: clean(input.delivery?.point) };
      const quote = calculateQuote(input.items, delivery);
      if (delivery.method !== 'pickup') requireValue(delivery.city.length >= 2, 'Укажите город.');
      if (delivery.method === 'pvz') requireValue(delivery.point === 'demo-pvz', 'Выберите демонстрационный ПВЗ.');
      if (delivery.method === 'courier') requireValue(delivery.address.length >= 5, 'Укажите адрес доставки.');
      // Discard hidden stale fields when switching between delivery methods.
      if (delivery.method === 'pickup') { delivery.city = ''; delivery.address = ''; }
      if (delivery.method !== 'courier') delivery.address = '';
      if (delivery.method !== 'pvz') delivery.point = '';
      const id = randomUUID();
      const order = { id, number: `TEST-${id.slice(0, 8).toUpperCase()}`, createdAt: new Date().toISOString(), customer, delivery, ...quote, status: 'awaiting_payment', paymentStatus: 'pending', history: [{ status: 'awaiting_payment', at: new Date().toISOString() }] };
      db.prepare('INSERT INTO orders (id, request_id, payload, created_at) VALUES (?, ?, ?, ?)').run(id, input.requestId, JSON.stringify(order), order.createdAt);
      return order;
    },
    pay(id, outcome) {
      const order = find(id);
      requireValue(['success', 'failure', 'cancel'].includes(outcome), 'Неизвестный результат тестовой оплаты.');
      if (order.paymentStatus === 'paid' && outcome === 'success') return order;
      requireValue(['awaiting_payment', 'payment_failed'].includes(order.status), 'Этот заказ уже обработан.');
      order.paymentStatus = outcome === 'success' ? 'paid' : outcome === 'failure' ? 'failed' : 'cancelled';
      order.status = outcome === 'success' ? 'paid' : outcome === 'failure' ? 'payment_failed' : 'cancelled';
      order.history.push({ status: order.status, at: new Date().toISOString() });
      return save(order);
    },
    advance(id, status) {
      const order = find(id);
      const next = { paid: 'packed', packed: order.delivery.method === 'pickup' ? 'delivered' : 'shipped', shipped: 'delivered' };
      requireValue(next[order.status] === status, 'Недопустимый переход состояния заказа.');
      order.status = status;
      order.history.push({ status, at: new Date().toISOString() });
      return save(order);
    },
  };
}
