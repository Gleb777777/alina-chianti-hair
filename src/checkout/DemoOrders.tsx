import { useEffect, useState } from 'react';
import { ArrowLeft, Package, RefreshCw } from 'lucide-react';
import { DemoPayment, OrderContact, OrderDetails } from './Checkout';
import { demoApi, errorMessage, money, statusLabels, sharedDemoEnabled } from './demo';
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
  return <main className="co-page"><div className="co-page-inner co-customer"><a className="co-link" href="/"><ArrowLeft size={16} /> В магазин</a><span className="co-eyebrow">Alina Chianti</span><h1>Ваш тестовый заказ</h1><p className="co-notice">Это демонстрация. Деньги не списываются, доставка не выполняется. Статус и срок сборки обновляются автоматически.</p>{error && <div className="co-error" role="alert">{error}<button className="co-link" onClick={() => setReload(value => value + 1)}>Повторить</button></div>}{order ? <article className="co-order-card"><h2>{order.number}</h2><OrderDetails order={order} /><DemoPayment order={order} onUpdate={setOrder} onPaid={() => { sessionStorage.removeItem('demoCheckoutAttempt'); localStorage.removeItem('cart:demo'); }} /><p className="co-hint">Электронный чек планируется отправлять на телефон после оплаты. В демке SMS и чеки не отправляются.</p><ol className="co-history">{order.history.map((entry, index) => <li key={index}><span>{entry.note || statusLabels[entry.status]}</span><time>{new Date(entry.at).toLocaleString('ru-RU')}</time></li>)}</ol><OrderContact /><a className="co-secondary" href="/test-orders">Открыть экран Алины</a></article> : !error && <p role="status">Загружаем заказ…</p>}</div></main>;
}

export function DemoShipment() {
  const id = new URLSearchParams(location.search).get('id');
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    if (!id) { setError('Не указан заказ.'); return; }
    void demoApi<DemoOrder>(`/orders/${id}`).then(value => { if (active) setOrder(value); }).catch(e => { if (active) setError(errorMessage(e)); });
    return () => { active = false; };
  }, [id]);
  return <main className="co-page co-shipment-page"><div className="co-page-inner co-customer"><a className="co-link co-no-print" href="/test-orders">← К заказам</a><span className="co-eyebrow">Карточка передачи · демонстрация</span><h1>Отправление в ПВЗ</h1><p className="co-notice">НЕ НАКЛАДНАЯ СДЭК. Это тестовая карточка, по ней нельзя сдать настоящую посылку.</p>{error && <p role="alert" className="co-error">{error}</p>}{order && <article className="co-order-card"><h2>Заказ магазина: {order.number}</h2>{order.shipment ? <><p className="co-label-number">{order.shipment.number}</p><p className="co-hint">Номер перевозчика в демке вымышленный. Настоящий номер и этикетка появятся после подключения API.</p></> : <p>Сначала подготовьте отправление на экране заказов.</p>}<OrderDetails order={order} /><div className="co-card-actions co-no-print"><button className="co-primary" onClick={() => window.print()}>Распечатать карточку</button><a className="co-secondary" href="https://lk.cdek.ru/" target="_blank" rel="noopener noreferrer">Личный кабинет СДЭК ↗</a></div><p className="co-hint">В кабинет СДЭК данные этой демонстрации не передаются. При сдаче настоящей посылки нужен реальный номер перевозчика.</p></article>}</div></main>;
}

function OrderCard({ order, onUpdate }: { order: DemoOrder; onUpdate: (order: DemoOrder) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [days, setDays] = useState('3');
  const [copied, setCopied] = useState(false);
  const next = ['confirmed', 'paid'].includes(order.status) ? ['packed', 'Заказ собран'] : order.status === 'packed' ? order.delivery.method === 'pickup' ? order.paymentMethod === 'on_receipt' ? null : ['delivered', 'Выдано покупателю'] : order.shipment ? ['shipped', 'Передано в доставку'] : null : order.status === 'shipped' ? ['delivered', 'Покупатель получил'] : null;
  async function action(path: string, data: unknown = {}) {
    if (busy) return;
    setBusy(true); setError('');
    try { onUpdate(await demoApi<DemoOrder>(`/orders/${order.id}/${path}`, data)); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  const notice = order.notifications?.[order.notifications.length - 1];
  return <article className="co-order-card"><div className="co-order-heading"><h2>{order.number}</h2><time>{new Date(order.createdAt).toLocaleString('ru-RU')}</time></div><OrderDetails order={order} />
    {['confirmed', 'paid', 'packed'].includes(order.status) && <div className="co-deadline-control"><label>Продлить срок сборки<select value={days} onChange={event => setDays(event.target.value)}><option value="1">На 1 день</option><option value="3">На 3 дня</option><option value="7">На 7 дней</option></select></label><button className="co-secondary" disabled={busy} onClick={() => void action('deadline', { days: Number(days), requestId: crypto.randomUUID() })}>Продлить срок</button><small>Новая дата появится у покупателя. Продление касается сборки, а не хранения в ПВЗ.</small></div>}
    {order.delivery.method === 'pvz' && ['paid', 'packed'].includes(order.status) && !order.shipment && <div className="co-dispatch"><h3>Передача перевозчику</h3><p className="co-hint">Подготовьте тестовый номер и карточку передачи. Затем отметьте фактическую сдачу посылки.</p><button className="co-secondary" disabled={busy} onClick={() => void action('shipment')}>Подготовить отправление · демо</button></div>}
    {order.shipment && <a className="co-secondary" href={`/test-shipment?id=${order.id}`} target="_blank" rel="noopener noreferrer">Карточка отправления ↗</a>}
    {order.status === 'packed' && order.paymentMethod === 'on_receipt' && <div className="co-collection"><h3>Оплата при выдаче · демо</h3><p className="co-hint">Нажмите после получения денег и передачи товара. В демке это только смена статуса.</p><div className="co-card-actions"><button className="co-primary" disabled={busy} onClick={() => void action('collection', { method: 'cash' })}>Получено наличными · выдать</button><button className="co-secondary" disabled={busy} onClick={() => void action('collection', { method: 'transfer' })}>Получен перевод · выдать</button></div></div>}
    {error && <p className="co-error" role="alert">{error}</p>}
    <div className="co-card-actions">{next && <button className="co-primary" disabled={busy} onClick={() => void action('status', { status: next[0] as OrderStatus })}>{busy ? 'Сохраняем…' : next[1]}</button>}<a className="co-secondary" href={`/test-order?id=${order.id}`} target="_blank" rel="noopener noreferrer">Страница покупателя ↗</a></div>
    {notice && <details className="co-notification"><summary>Пример уведомления Алине</summary><p className="co-hint">Так будет выглядеть сообщение в Telegram. В этой демке оно не отправляется.</p><pre>{notice.text}</pre><button className="co-link" onClick={() => { void navigator.clipboard.writeText(notice.text).then(() => setCopied(true)).catch(() => setError('Не удалось скопировать. Выделите текст сообщения вручную.')); }}>{copied ? 'Скопировано' : 'Скопировать текст'}</button></details>}
  </article>;
}

export default function DemoOrders({ embedded = false }: { embedded?: boolean }) {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => demoApi<DemoOrder[]>('/orders').then(value => { if (active) { setOrders(value); setError(''); } }).catch(e => { if (active) setError(errorMessage(e)); }).finally(() => { if (active) setLoading(false); });
    void load(); const interval = setInterval(load, 5000);
    return () => { active = false; clearInterval(interval); };
  }, [reload]);
  const paid = orders.filter(order => order.paymentStatus === 'paid');
  const visible = orders.filter(order => order.status !== 'cancelled' && (filter === 'all' || (filter === 'active' ? ['confirmed', 'paid', 'packed', 'shipped'].includes(order.status) : order.status === filter)));
  return <main className={embedded ? 'co-embedded' : 'co-page'}><div className="co-page-inner">
    {!embedded && <a href="/" className="co-link"><ArrowLeft size={16} /> В магазин</a>}
    <header className="co-orders-header"><div><span className="co-eyebrow">Alina Chianti · экран Алины</span><h1>Тестовые заказы</h1></div><button className="co-secondary" onClick={() => setReload(value => value + 1)}><RefreshCw size={17} /> Обновить</button></header>
    <p className="co-notice">{sharedDemoEnabled ? 'Версия для проверки по ссылке. Здесь видны только тестовые заказы, созданные в этом браузере; они доступны до 7 дней. ' : 'Локальная демонстрация без входа. Заказы сохраняются на тестовом сервере, отдельно от рабочего магазина. '}Используйте вымышленные данные. Кнопки ниже имитируют обработку и доставку.</p>
    <div className="co-stats"><div><span>Всего заказов</span><strong>{orders.filter(order => order.status !== 'cancelled').length}</strong></div><div><span>В работе</span><strong>{orders.filter(order => ['confirmed', 'paid', 'packed', 'shipped'].includes(order.status)).length}</strong></div><div><span>Тестовых оплат</span><strong>{money(paid.reduce((sum, order) => sum + order.total, 0))}</strong></div></div>
    <div className="co-filters" role="group" aria-label="Фильтр заказов">{[['all', 'Все'], ['active', 'В работе'], ['awaiting_payment', 'Ждут оплаты'], ['delivered', 'Получены']].map(([value, label]) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div>
    {error && <p className="co-error" role="alert">{error}</p>}
    {loading ? <p role="status">Загружаем заказы…</p> : visible.length === 0 ? <div className="co-empty"><Package size={36} /><h2>Пока нет заказов</h2><p>Оформите тестовую покупку в магазине — заказ появится здесь.</p><a className="co-primary" href="/#products">Выбрать товары</a></div> : <div className="co-orders-grid">{visible.map(order => <OrderCard key={order.id} order={order} onUpdate={updated => setOrders(prev => prev.map(item => item.id === updated.id ? updated : item))} />)}</div>}
  </div></main>;
}
