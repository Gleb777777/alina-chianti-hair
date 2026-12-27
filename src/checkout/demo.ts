export const demoCheckoutEnabled = import.meta.env.VITE_CHECKOUT_DEMO === 'true';
export const sharedDemoEnabled = import.meta.env.VITE_SHARED_DEMO === 'true';
export type DeliveryMethod = 'pickup' | 'pvz';
export type PaymentMethod = 'online' | 'on_receipt';
export type OrderStatus = 'awaiting_payment' | 'payment_failed' | 'confirmed' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export interface DemoCartItem { id: number; name: string; price: string; quantity: number; image?: string }
export interface Delivery { method: DeliveryMethod; city: string; address: string; point: string; pointName?: string }
export interface Quote {
  items: { id: number; name: string; image?: string; quantity: number; unitPrice: number; lineTotal: number }[];
  subtotal: number; shipping: number; total: number;
}
export interface DemoOrder extends Quote {
  id: string; number: string; createdAt: string;
  customer: { name: string; phone: string };
  delivery: Delivery; status: OrderStatus; paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled';
  paymentMethod?: PaymentMethod; settlement?: 'cash' | 'transfer';
  dispatchBy?: string; deadlineExtensions?: number;
  shipment?: { number: string; createdAt: string; carrier: string; demo: boolean };
  notifications?: { id: string; at: string; title: string; text: string }[];
  history: { status: OrderStatus; at: string; note?: string }[];
}
export const money = (value: number) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
export const deliveryLabels: Record<string, string> = { pickup: 'Самовывоз из студии', pvz: 'Доставка в ПВЗ', courier: 'Доставка · предыдущая версия теста' };
export const statusLabels: Record<OrderStatus, string> = { awaiting_payment: 'Ожидает тестовой оплаты', payment_failed: 'Тестовая оплата не прошла', confirmed: 'Принят · оплата при получении', paid: 'Тестовая оплата прошла', packed: 'Собран', shipped: 'Передан в доставку', delivered: 'Получен', cancelled: 'Отменён ранее' };
export const date = (value: string) => new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });
export async function demoApi<T>(path: string, data?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (sharedDemoEnabled) {
    let token = localStorage.getItem('demoSession');
    if (!token) { token = crypto.randomUUID(); localStorage.setItem('demoSession', token); }
    headers['X-Demo-Session'] = token;
  }
  const response = await fetch(`/api/demo${path}`, {
    method: data === undefined ? 'GET' : 'POST',
    headers,
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error('Тестовый сервер недоступен. Повторите попытку.'); }
  if (!response.ok) throw new Error(result.error || 'Не удалось обработать запрос.');
  return result;
}
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Не удалось выполнить действие. Повторите попытку.';
