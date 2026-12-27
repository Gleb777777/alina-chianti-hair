import { randomUUID } from 'node:crypto';
import products from './demo-catalog.json' with { type: 'json' };
import points from './demo-points.json' with { type: 'json' };

export const deliveryPrices = { pickup: 0, pvz: 350 };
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

export function createOrder(input) {
      requireValue(input && input.demo === true, 'Доступен только демонстрационный режим.');
      requireValue(typeof input.requestId === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(input.requestId), 'Обновите страницу и повторите оформление.');
      const customer = { name: clean(input.customer?.name, 100), phone: clean(input.customer?.phone, 30) };
      requireValue(customer.name.length >= 2, 'Укажите имя получателя.');
      requireValue(/^(?:7|8)\d{10}$/.test(customer.phone.replace(/\D/g, '')), 'Укажите российский номер телефона из 11 цифр.');
      const delivery = { method: input.delivery?.method, city: '', address: '', point: '', pointName: '' };
      const quote = calculateQuote(input.items, delivery);
      if (delivery.method === 'pvz') {
        const point = points.find(item => item.id === input.delivery.point);
        requireValue(point, 'Выберите пункт на карте или в списке.');
        Object.assign(delivery, { point: point.id, city: point.city, address: point.address, pointName: point.name });
      }
      const paymentMethod = input.paymentMethod ?? 'online';
      requireValue(['online', 'on_receipt'].includes(paymentMethod), 'Выберите способ оплаты.');
      requireValue(paymentMethod !== 'on_receipt' || delivery.method === 'pickup', 'Оплата при получении доступна только в студии.');
      const id = randomUUID();
      const createdAt = new Date().toISOString();
      const status = paymentMethod === 'on_receipt' ? 'confirmed' : 'awaiting_payment';
      const order = { id, number: `TEST-${id.slice(0, 8).toUpperCase()}`, createdAt, customer, delivery, ...quote, paymentMethod, status, paymentStatus: 'pending', dispatchBy: new Date(Date.now() + 3 * 86400000).toISOString(), deadlineExtensions: 0, notifications: [], history: [{ status, at: createdAt }] };
      if (status === 'confirmed') notify(order, 'Новый заказ · оплата при получении');
      return order;
}

function notify(order, title) {
  order.notifications ??= [];
  order.notifications.push({ id: randomUUID(), at: new Date().toISOString(), title, text: `${title}\n${order.number}\n${order.customer.name} · ${order.customer.phone}\n${order.items.map(item => `${item.name} × ${item.quantity}`).join('\n')}\nИтого: ${order.total} ₽\n${order.delivery.method === 'pickup' ? 'Самовывоз из студии' : `${order.delivery.city}, ${order.delivery.pointName || order.delivery.point}`}\n${order.paymentStatus === 'paid' ? 'Оплачено' : 'Оплата при получении'}\nСобрать до: ${new Date(order.dispatchBy || Date.now()).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' })}` });
}

export function applyPayment(order, outcome) {
      requireValue(['success', 'failure'].includes(outcome), 'По вопросам отмены напишите Алине.');
      requireValue(order.paymentMethod !== 'on_receipt', 'Оплата этого заказа отмечается при выдаче в студии.');
      if (order.paymentStatus === 'paid' && outcome === 'success') return order;
      requireValue(['awaiting_payment', 'payment_failed'].includes(order.status), 'Этот заказ уже обработан.');
      order.paymentStatus = outcome === 'success' ? 'paid' : 'failed';
      order.status = outcome === 'success' ? 'paid' : 'payment_failed';
      if (outcome === 'success') order.dispatchBy = new Date(Date.now() + 3 * 86400000).toISOString();
      order.history.push({ status: order.status, at: new Date().toISOString() });
      if (outcome === 'success') notify(order, 'Новый оплаченный заказ');
      return order;
}

export function advanceOrder(order, status) {
      const next = { confirmed: 'packed', paid: 'packed', packed: order.delivery.method === 'pickup' ? 'delivered' : 'shipped', shipped: 'delivered' };
      requireValue(next[order.status] === status, 'Недопустимый переход состояния заказа.');
      if (status === 'shipped') requireValue(order.shipment, 'Сначала подготовьте тестовое отправление.');
      if (status === 'delivered') requireValue(order.paymentStatus === 'paid', 'Подтвердите оплату при выдаче.');
      order.status = status;
      order.history.push({ status, at: new Date().toISOString() });
      return order;
}

export function prepareShipment(order) {
  requireValue(order.delivery.method === 'pvz' && order.paymentStatus === 'paid', 'Отправление доступно только для оплаченной доставки в ПВЗ.');
  if (order.shipment) return order;
  requireValue(['paid', 'packed'].includes(order.status), 'Этот заказ пока нельзя передать перевозчику.');
  order.shipment = { number: `DEMO-CDEK-${order.id.slice(0, 8).toUpperCase()}`, createdAt: new Date().toISOString(), carrier: 'cdek', demo: true };
  order.history.push({ status: order.status, at: order.shipment.createdAt, note: 'Подготовлено тестовое отправление. Настоящая накладная не создавалась.' });
  return order;
}

export function extendDeadline(order, days, requestId) {
  requireValue(typeof requestId === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(requestId), 'Обновите страницу и повторите продление.');
  if (order.deadlineRequests?.includes(requestId)) return order;
  requireValue(['confirmed', 'paid', 'packed'].includes(order.status), 'Продлить сборку можно до передачи или выдачи заказа.');
  requireValue(Number.isInteger(days) && days >= 1 && days <= 14, 'Выберите от 1 до 14 дней.');
  const baseline = order.dispatchBy ? Date.parse(order.dispatchBy) : Date.parse(order.createdAt) + 3 * 86400000;
  const extended = Math.max(Date.now(), baseline) + days * 86400000;
  requireValue(extended <= Date.parse(order.createdAt) + 30 * 86400000, 'Общий срок сборки в демке — не более 30 дней.');
  order.dispatchBy = new Date(extended).toISOString();
  order.deadlineExtensions = (order.deadlineExtensions || 0) + 1;
  order.deadlineRequests = [...(order.deadlineRequests || []), requestId];
  order.history.push({ status: order.status, at: new Date().toISOString(), note: `Срок сборки продлён до ${new Date(extended).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' })}.` });
  notify(order, 'Изменён срок сборки');
  return order;
}

export function collectPayment(order, method) {
  requireValue(['cash', 'transfer'].includes(method), 'Выберите наличные или перевод.');
  requireValue(order.delivery.method === 'pickup' && order.paymentMethod === 'on_receipt', 'Оплата при выдаче доступна для самовывоза.');
  if (order.status === 'delivered' && order.paymentStatus === 'paid' && order.settlement === method) return order;
  requireValue(order.status === 'packed' && order.paymentStatus !== 'paid', 'Сначала соберите заказ.');
  order.paymentStatus = 'paid'; order.settlement = method;
  order.history.push({ status: 'packed', at: new Date().toISOString(), note: `Демо: оплата ${method === 'cash' ? 'наличными' : 'переводом'} при получении.` });
  return advanceOrder(order, 'delivered');
}
