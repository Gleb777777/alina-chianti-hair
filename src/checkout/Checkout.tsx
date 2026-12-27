import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Check, MapPin, Package, ShoppingBag, X } from 'lucide-react';
import { date, demoApi, deliveryLabels, errorMessage, money, statusLabels } from './demo';
import type { Delivery, DeliveryMethod, DemoCartItem, DemoOrder, PaymentMethod, Quote } from './demo';
import PickupMap from './PickupMap';
import './checkout.css';

const options: { method: DeliveryMethod; title: string; detail: string; icon: typeof Package }[] = [
  { method: 'pickup', title: 'Из студии', detail: 'Самовывоз · бесплатно', icon: ShoppingBag },
  { method: 'pvz', title: 'В пункт выдачи', detail: 'Доставка · демо 350 ₽', icon: Package },
];

export function OrderDetails({ order }: { order: DemoOrder }) {
  return <>
    <div className="co-status"><span className="co-dot" />{statusLabels[order.status]}</div>
    <dl className="co-details">
      <div><dt>Получатель</dt><dd>{order.customer.name}<br />{order.customer.phone}</dd></div>
      <div><dt>Получение</dt><dd>{deliveryLabels[order.delivery.method]}
        {order.delivery.city && <><br />{order.delivery.city}</>}
        {order.delivery.pointName && <><br />{order.delivery.pointName}</>}
        {order.delivery.address && <><br />{order.delivery.address}</>}
      </dd></div>
      <div><dt>Оплата</dt><dd>{order.paymentStatus === 'paid' ? `Оплачено · ${order.settlement === 'cash' ? 'наличными в демке' : order.settlement === 'transfer' ? 'переводом в демке' : 'тестовый платёж'}` : order.paymentMethod === 'on_receipt' ? 'При получении · наличными или переводом' : 'Сейчас на сайте · тестовая оплата'}</dd></div>
      {order.dispatchBy && <div><dt>{order.delivery.method === 'pickup' ? 'Собрать до' : 'Передать перевозчику до'}</dt><dd>{date(order.dispatchBy)}{Boolean(order.deadlineExtensions) && <small className="co-deadline-note">Срок изменён Алиной</small>}</dd></div>}
    </dl>
    <div className="co-lines">{order.items.map(item => <div key={item.id}><span>{item.name} <small>× {item.quantity}</small></span><strong>{money(item.lineTotal)}</strong></div>)}</div>
    <div className="co-totals"><div><span>Товары</span><span>{money(order.subtotal)}</span></div><div><span>{order.delivery.method === 'pickup' ? 'Самовывоз' : 'Доставка · демо'}</span><span>{money(order.shipping)}</span></div><div className="co-total"><span>Итого</span><strong>{money(order.total)}</strong></div></div>
    {order.shipment && <div className="co-shipment-summary"><span className="co-eyebrow">Тестовое отправление</span><strong>{order.shipment.number}</strong><p>Это пример номера. Перевозчик пока не получил заявку.</p></div>}
  </>;
}

export function DemoPayment({ order, onUpdate, onPaid }: { order: DemoOrder; onUpdate: (order: DemoOrder) => void; onPaid?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  async function pay(outcome: 'success' | 'failure') {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError('');
    try {
      const updated = await demoApi<DemoOrder>(`/orders/${order.id}/payment`, { outcome });
      if (updated.paymentStatus === 'paid') sessionStorage.removeItem('demoCheckoutAttempt');
      onUpdate(updated);
      if (updated.paymentStatus === 'paid') onPaid?.();
    } catch (e) { setError(errorMessage(e)); }
    finally { pending.current = false; setBusy(false); }
  }
  if (order.paymentMethod === 'on_receipt' || !['awaiting_payment', 'payment_failed'].includes(order.status)) return null;
  return <section className="co-payment" aria-label="Тестовая оплата">
    <span className="co-eyebrow">Демонстрация оплаты</span><h3>Осталось оплатить</h3>
    <p>Деньги не списываются. Банковская карта не нужна.</p>
    {order.status === 'payment_failed' && <p className="co-error" role="alert">Тестовый отказ банка. Можно повторить оплату этого же заказа.</p>}
    {error && <p className="co-error" role="alert">{error}</p>}
    <button className="co-primary" disabled={busy} onClick={() => pay('success')}>{busy ? 'Обрабатываем…' : `Имитировать оплату ${money(order.total)}`}</button>
    <div className="co-payment-actions"><button className="co-link" disabled={busy} onClick={() => pay('failure')}>Проверить отказ оплаты</button></div>
  </section>;
}

export function OrderContact() {
  return <p className="co-hint">Нужно изменить заказ или отказаться от него? <a className="co-link" href="https://t.me/ChiantiPro" target="_blank" rel="noopener noreferrer">Напишите Алине</a>.</p>;
}

export default function Checkout({ items, onClose, onPaid }: { items: DemoCartItem[]; onClose: () => void; onPaid: () => void }) {
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [delivery, setDelivery] = useState<Delivery>({ method: 'pickup', city: '', address: '', point: '' });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [quoteError, setQuoteError] = useState('');
  const [quoteRetry, setQuoteRetry] = useState(0);
  const pending = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);
  const canClose = useRef(true); canClose.current = !busy;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && canClose.current) onClose();
      if (event.key !== 'Tab') return;
      const focusable = [...(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]') || [])];
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); previous?.focus(); };
  }, [onClose]);

  useEffect(() => {
    if (order) return;
    let active = true; setQuoting(true); setQuoteError('');
    demoApi<Quote>('/quote', { items: items.map(({ id, quantity }) => ({ id, quantity })), delivery: { method: delivery.method } })
      .then(result => { if (active) setQuote(result); })
      .catch(e => { if (active) { setQuote(null); setQuoteError(errorMessage(e)); } })
      .finally(() => { if (active) setQuoting(false); });
    return () => { active = false; };
  }, [items, delivery.method, quoteRetry, order]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending.current || !accepted || !quote || quoting) return;
    if (delivery.method === 'pvz' && !delivery.point) { setError('Выберите пункт выдачи на карте или в списке.'); return; }
    pending.current = true; setBusy(true); setError('');
    try {
      const payload = { customer, delivery, paymentMethod, items: items.map(({ id, quantity }) => ({ id, quantity })), demo: true };
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload)));
      const fingerprint = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
      let attempt: { fingerprint?: string; id?: string } = {};
      try { attempt = JSON.parse(sessionStorage.getItem('demoCheckoutAttempt') || '{}'); } catch { /* Start a fresh attempt. */ }
      const requestId = attempt.fingerprint === fingerprint && attempt.id ? attempt.id : crypto.randomUUID();
      sessionStorage.setItem('demoCheckoutAttempt', JSON.stringify({ fingerprint, id: requestId }));
      const created = await demoApi<DemoOrder>('/orders', { ...payload, requestId });
      setOrder(created); localStorage.setItem('lastDemoOrder', created.id);
      if (created.paymentMethod === 'on_receipt') { sessionStorage.removeItem('demoCheckoutAttempt'); onPaid(); }
      dialog.current?.scrollTo({ top: 0 });
    } catch (e) { setError(errorMessage(e)); }
    finally { pending.current = false; setBusy(false); }
  }
  const paid = () => { sessionStorage.removeItem('demoCheckoutAttempt'); onPaid(); dialog.current?.scrollTo({ top: 0 }); };
  const acceptedOrder = order && (order.paymentStatus === 'paid' || order.paymentMethod === 'on_receipt');
  const title = order ? acceptedOrder ? 'Заказ принят!' : 'Заказ почти готов' : 'Оформление заказа';
  return <div className="co-overlay" onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <div className={`co-dialog ${delivery.method === 'pvz' && !order ? 'co-dialog-map' : ''}`} ref={dialog} role="dialog" aria-modal="true" aria-labelledby="checkout-title" tabIndex={-1}>
      <header className="co-header"><div><span className="co-eyebrow">Alina Chianti · тестовая покупка</span><h2 id="checkout-title">{title}</h2></div><button className="co-icon" onClick={onClose} disabled={busy} aria-label="Закрыть оформление"><X size={21} /></button></header>
      <div className="co-notice">Демонстрация: используйте вымышленные контакты. Деньги не списываются, сообщения и посылки не отправляются.</div>
      {order ? <div className="co-order-result">
        {acceptedOrder && <div className="co-success-icon"><Check size={30} /></div>}
        <p className="co-order-number">{order.number}</p><OrderDetails order={order} />
        <DemoPayment order={order} onUpdate={setOrder} onPaid={paid} />
        {acceptedOrder && <p className="co-hint">{order.paymentMethod === 'on_receipt' ? 'Заказ уже в работе. Оплатите наличными или переводом при получении в студии.' : 'Заказ сохранён и готов к сборке.'} Пример уведомления доступен на экране Алины.</p>}
        <p className="co-hint">Чек планируется отправлять на указанный телефон после оплаты. В демке чеки и SMS не отправляются.</p>
        <div className="co-result-links"><a className="co-primary" href={`/test-order?id=${order.id}`}>Открыть страницу заказа</a><a className="co-secondary" href="/test-orders" target="_blank" rel="noopener noreferrer">Посмотреть со стороны Алины</a><button className="co-link" onClick={onClose}>Вернуться в магазин</button></div><OrderContact />
      </div> : <form onSubmit={submit} className="co-layout">
        <div className="co-form">
          <section><h3><span>01</span> Получатель</h3><div className="co-fields">
            <button type="button" className="co-link" onClick={() => setCustomer({ name: 'Тестовый покупатель', phone: '+7 900 000-00-00' })}>Заполнить тестовыми данными</button>
            <label>Имя получателя<input autoComplete="off" required minLength={2} maxLength={100} value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder="Например, Тестовый покупатель" /></label>
            <label>Телефон<input type="tel" autoComplete="off" required maxLength={30} value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} placeholder="+7 900 000-00-00" /></label>
            <p className="co-hint">Для связи по заказу и электронного чека. В демке звонков и SMS не будет.</p>
          </div></section>
          <section><h3><span>02</span> Как получить заказ</h3><div className="co-delivery-options" role="group" aria-label="Способ получения">{options.map(({ method, title: optionTitle, detail, icon: Icon }) => <button key={method} type="button" className={`co-delivery ${delivery.method === method ? 'is-selected' : ''}`} aria-pressed={delivery.method === method} onClick={() => { setDelivery({ method, city: '', address: '', point: '' }); if (method === 'pvz') setPaymentMethod('online'); setError(''); }}><Icon size={22} /><strong>{optionTitle}</strong><small>{detail}</small></button>)}</div>
            {delivery.method === 'pickup' ? <p className="co-pickup"><MapPin size={18} /> Студия Алины: Сходня, ул. Овражная, вл. 22, 2-й этаж. Время выдачи согласуем после сборки.</p> : <PickupMap selected={delivery.point} onSelect={point => { setDelivery({ method: 'pvz', city: point?.city || '', address: point?.address || '', point: point?.id || '', pointName: point?.name }); setError(''); }} />}
          </section>
          <section><h3><span>03</span> Как оплатить</h3>{delivery.method === 'pickup' ? <div className="co-pay-options" role="group" aria-label="Способ оплаты"><button type="button" className={paymentMethod === 'online' ? 'is-selected' : ''} aria-pressed={paymentMethod === 'online'} onClick={() => setPaymentMethod('online')}><strong>Сейчас на сайте</strong><small>Проверить тестовую оплату</small></button><button type="button" className={paymentMethod === 'on_receipt' ? 'is-selected' : ''} aria-pressed={paymentMethod === 'on_receipt'} onClick={() => setPaymentMethod('on_receipt')}><strong>При получении</strong><small>Наличными или переводом в студии</small></button></div> : <p className="co-pickup">Товар и доставка оплачиваются вместе перед отправкой. В демке — без списания денег.</p>}</section>
          <button className="co-link co-back" type="button" onClick={onClose}><ArrowLeft size={16} /> К корзине</button>
        </div>
        <aside className="co-summary"><span className="co-eyebrow">Ваш заказ</span><h3>Всё для красивых волос</h3>
          {quote && <><div className="co-product-list">{quote.items.map(item => <div className="co-product" key={item.id}>{item.image && <img src={item.image} alt="" />}<div><strong>{item.name}</strong><small>{item.quantity} шт. × {money(item.unitPrice)}</small></div><span>{money(item.lineTotal)}</span></div>)}</div><div className="co-totals"><div><span>Товары</span><span>{money(quote.subtotal)}</span></div><div><span>{delivery.method === 'pickup' ? 'Самовывоз' : 'Доставка · демо'}</span><span>{quoting ? 'Считаем…' : money(quote.shipping)}</span></div><div className="co-total"><span>Итого</span><strong>{quoting ? '…' : money(quote.total)}</strong></div></div></>}
          {quoting && !quote && <p role="status">Считаем заказ…</p>}
          {quoteError && <div className="co-error" role="alert">{quoteError}<button type="button" className="co-link" onClick={() => setQuoteRetry(value => value + 1)}>Повторить расчёт</button></div>}
          <label className="co-consent"><input type="checkbox" required checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>Понимаю, что это тестовая покупка без списания денег и настоящей доставки.</span></label>
          {error && <p className="co-error" role="alert">{error}</p>}
          <button className="co-primary" disabled={busy || quoting || !quote || !accepted}>{busy ? 'Сохраняем заказ…' : paymentMethod === 'on_receipt' ? 'Заказать · оплата при получении' : 'К тестовой оплате'}</button><p className="co-hint co-center">{paymentMethod === 'on_receipt' ? 'Сейчас платить не нужно' : 'Карта не потребуется'}</p>
        </aside>
      </form>}
    </div>
  </div>;
}
