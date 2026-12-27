import { createHash } from 'node:crypto';
import { createOrder, applyPayment, advanceOrder, prepareShipment, extendDeadline, collectPayment, DemoError } from './demo-domain.mjs';

const lifetime = 7 * 24 * 60 * 60 * 1000;
export function sessionKey(token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(token)) throw new DemoError('Обновите страницу для начала теста.', 401);
  return createHash('sha256').update(token).digest('hex');
}

export function createCloudDemoStore(blobs, token, clock = Date.now) {
  const key = `sessions/${sessionKey(token)}`;
  const fresh = () => ({ createdAt: clock(), orders: [], attempts: {} });
  const read = async () => {
    const entry = await blobs.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    return { etag: entry?.etag, state: entry && clock() - entry.data.createdAt < lifetime ? entry.data : fresh() };
  };
  const find = (state, id) => {
    const order = state.orders.find(item => item.id === id);
    if (!order) throw new DemoError('Тестовый заказ не найден в этом браузере или срок теста истёк.', 404);
    return order;
  };
  const mutate = async action => {
    for (let retry = 0; retry < 8; retry++) {
      const { state, etag } = await read();
      const { value, changed = true } = action(state);
      if (!changed) return value;
      const result = await blobs.setJSON(key, state, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
      if (result.modified) return value;
    }
    throw new DemoError('Заказ одновременно обновляется в другой вкладке. Повторите действие.', 409);
  };
  return {
    list: async () => (await read()).state.orders.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    get: async id => find((await read()).state, id),
    create(input) {
      const validated = createOrder(input);
      return mutate(state => {
        const existing = state.attempts[input.requestId];
        if (existing) return { value: find(state, existing), changed: false };
        if (state.orders.length >= 40) throw new DemoError('Для одного теста доступно до 40 заказов.', 429);
        state.orders.push(validated);
        state.attempts[input.requestId] = validated.id;
        return { value: validated };
      });
    },
    pay: (id, outcome) => mutate(state => ({ value: applyPayment(find(state, id), outcome) })),
    advance: (id, status) => mutate(state => ({ value: advanceOrder(find(state, id), status) })),
    shipment: id => mutate(state => ({ value: prepareShipment(find(state, id)) })),
    deadline: (id, days, requestId) => mutate(state => ({ value: extendDeadline(find(state, id), days, requestId) })),
    collection: (id, method) => mutate(state => ({ value: collectPayment(find(state, id), method) })),
  };
}
