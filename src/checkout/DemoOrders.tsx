import { useEffect, useState } from 'react';
import { ArrowLeft, Package, RefreshCw } from 'lucide-react';
import { DemoPayment, OrderDetails } from './Checkout';
import { demoApi, deliveryLabels, errorMessage, money, statusLabels, sharedDemoEnabled } from './demo';
import type { DemoOrder, OrderStatus } from './demo';
import './checkout.css';

export function DemoBanner() {
  const lastOrder = localStorage.getItem('lastDemoOrder');
  return <div className="co-demo-banner"><span>Тестовый магазин · без списания денег и отправки посылок</span><nav>{lastOrder && <a href={`/test-order?id=${lastOrder}`}>Мой тестовый заказ</a>}<a href="/test-orders">Заказы для Алины ↗</a></nav></div>;
}

export function CustomerDemoOrder() {
  const id = new URLSearchParams(location.search).get('id');
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!id) { setError('В ссылке не указан номер тестового заказа.'); return; }
    let active = true;
    const load = () => demoApi<DemoOrder>(`/orders/${id}`).then(value => { if (active) { setOrder(value); setError(''); } }).catch(e => { if (active) setError(errorMessage(e)); });
    void load(); const interval = setInterval(load, 5000);
    return () => { active = false; clearInterval(interval); };
  }, [id, reload]);
  return <main className="co-page"><div className="co-page-inner co-customer"><a className="co-link" href="/"><ArrowLeft size={16} /> В магазин</a><span className="co-eyebrow">Alina Chianti</span><h1>Ваш тестовый заказ</h1><p className="co-notice">Это демонстрация. Деньги не списываются, доставка не выполняется. Статус обновляется автоматически.</p>{error && <div className="co-error" role="alert">{error}<button className="co-link" onClick={() => setReload(value => value + 1)}>Повторить</button></div>}{order ? <article className="co-order-card"><h2>{order.number}</h2><OrderDetails order={order} /><DemoPayment order={order} onUpdate={setOrder} onPaid={() => { sessionStorage.removeItem('demoCheckoutAttempt'); localStorage.removeItem('cart:demo'); }} /><ol className="co-history">{order.history.map((entry, index) => <li key={index}><span>{statusLabels[entry.status]}</span><time>{new Date(entry.at).toLocaleString('ru-RU')}</time></li>)}</ol><a className="co-secondary" href="/test-orders">Открыть экран Алины</a></article> : !error && <p role="status">Загружаем заказ…</p>}</div></main>;
}

export default function DemoOrders({ embedded = false }: { embedded?: boolean }) {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => demoApi<DemoOrder[]>('/orders').then(value => { if (active) { setOrders(value); setError(''); } }).catch(e => { if (active) setError(errorMessage(e)); }).finally(() => { if (active) setLoading(false); });
    void load(); const interval = setInterval(load, 5000);
    return () => { active = false; clearInterval(interval); };
  }, [reload]);
  async function advance(order: DemoOrder, status: OrderStatus) {
    if (busy) return;
    setBusy(order.id); setError('');
    try { const updated = await demoApi<DemoOrder>(`/orders/${order.id}/status`, { status }); setOrders(prev => prev.map(item => item.id === updated.id ? updated : item)); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(null); }
  }
  const paid = orders.filter(order => order.paymentStatus === 'paid');
  const visible = orders.filter(order => filter === 'all' || (filter === 'active' ? ['paid', 'packed', 'shipped'].includes(order.status) : order.status === filter));
  return <main className={embedded ? 'co-embedded' : 'co-page'}><div className="co-page-inner">
    {!embedded && <a href="/" className="co-link"><ArrowLeft size={16} /> В магазин</a>}
    <header className="co-orders-header"><div><span className="co-eyebrow">Alina Chianti · экран Алины</span><h1>Тестовые заказы</h1></div><button className="co-secondary" onClick={() => setReload(value => value + 1)}><RefreshCw size={17} /> Обновить</button></header>
    <p className="co-notice">{sharedDemoEnabled ? 'Версия для проверки по ссылке. Здесь видны только тестовые заказы, созданные в этом браузере; они доступны до 7 дней. ' : 'Локальная демонстрация без входа. Заказы сохраняются на тестовом сервере, отдельно от рабочего магазина. '}Используйте вымышленные данные. Кнопки ниже имитируют обработку и доставку.</p>
    <div className="co-stats"><div><span>Всего заказов</span><strong>{orders.length}</strong></div><div><span>В работе</span><strong>{orders.filter(order => ['paid', 'packed', 'shipped'].includes(order.status)).length}</strong></div><div><span>Тестовых оплат</span><strong>{money(paid.reduce((sum, order) => sum + order.total, 0))}</strong></div></div>
    <div className="co-filters" role="group" aria-label="Фильтр заказов">{[['all', 'Все'], ['active', 'В работе'], ['awaiting_payment', 'Ждут оплаты'], ['delivered', 'Получены'], ['cancelled', 'Отменены']].map(([value, label]) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div>
    {error && <p className="co-error" role="alert">{error}</p>}
    {loading ? <p role="status">Загружаем заказы…</p> : visible.length === 0 ? <div className="co-empty"><Package size={36} /><h2>Пока нет заказов</h2><p>Оформите тестовую покупку в магазине — заказ появится здесь.</p><a className="co-primary" href="/#products">Выбрать товары</a></div> : <div className="co-orders-grid">{visible.map(order => {
      const next = order.status === 'paid' ? ['packed', 'Заказ собран'] : order.status === 'packed' ? order.delivery.method === 'pickup' ? ['delivered', 'Выдано покупателю'] : ['shipped', 'Передано в доставку'] : order.status === 'shipped' ? ['delivered', 'Покупатель получил'] : null;
      return <article className="co-order-card" key={order.id}><div className="co-order-heading"><h2>{order.number}</h2><time>{new Date(order.createdAt).toLocaleString('ru-RU')}</time></div><OrderDetails order={order} />{order.delivery.method !== 'pickup' && <p className="co-hint">{deliveryLabels[order.delivery.method]}: Алина может отнести посылку в пункт приёма или вызвать курьера. В этой версии отправление не создаётся.</p>}<div className="co-card-actions">{next && <button className="co-primary" disabled={busy !== null} onClick={() => advance(order, next[0] as OrderStatus)}>{busy === order.id ? 'Сохраняем…' : next[1]}</button>}<a className="co-secondary" href={`/test-order?id=${order.id}`} target="_blank" rel="noopener noreferrer">Страница покупателя ↗</a></div></article>;
    })}</div>}
  </div></main>;
}
