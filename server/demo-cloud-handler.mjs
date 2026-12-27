import { calculateQuote, DemoError } from './demo-domain.mjs';
import { createCloudDemoStore, sessionKey } from './demo-cloud-store.mjs';

const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });
async function readBody(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new DemoError('Ожидается JSON-запрос.', 415);
  const chunks = []; let size = 0;
  if (request.body) for await (const chunk of request.body) {
    size += chunk.length;
    if (size > 32768) throw new DemoError('Слишком большой запрос.', 413);
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('Invalid object');
    return data;
  } catch { throw new DemoError('Некорректный запрос.'); }
}

export function createCloudDemoHandler({ enabled, getBlobs }) {
  return async request => {
    try {
      if (!enabled) throw new DemoError('Тестовая версия здесь отключена.', 404);
      const url = new URL(request.url);
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) throw new DemoError('Недопустимый источник запроса.', 403);
      const token = request.headers.get('X-Demo-Session');
      sessionKey(token);
      const path = url.pathname.replace(/^\/(?:api\/demo|\.netlify\/functions\/demo-api)(?=\/|$)/, '');
      if (path === '/quote' && request.method === 'POST') {
        const data = await readBody(request);
        return json(calculateQuote(data.items, data.delivery));
      }
      const store = createCloudDemoStore(getBlobs(), token);
      if (path === '/orders' && request.method === 'GET') return json(await store.list());
      if (path === '/orders' && request.method === 'POST') return json(await store.create(await readBody(request)));
      const match = path.match(/^\/orders\/([a-f0-9-]{36})(?:\/(payment|status|shipment|deadline|collection))?$/);
      if (match && !match[2] && request.method === 'GET') return json(await store.get(match[1]));
      if (match?.[2] === 'payment' && request.method === 'POST') return json(await store.pay(match[1], (await readBody(request)).outcome));
      if (match?.[2] === 'status' && request.method === 'POST') return json(await store.advance(match[1], (await readBody(request)).status));
      if (match?.[2] === 'shipment' && request.method === 'POST') { await readBody(request); return json(await store.shipment(match[1])); }
      if (match?.[2] === 'deadline' && request.method === 'POST') { const data = await readBody(request); return json(await store.deadline(match[1], data.days, data.requestId)); }
      if (match?.[2] === 'collection' && request.method === 'POST') return json(await store.collection(match[1], (await readBody(request)).method));
      throw new DemoError('Страница не найдена.', 404);
    } catch (error) {
      if (!(error instanceof DemoError)) console.error('Demo storage request failed:', error.name);
      return json({ error: error instanceof DemoError ? error.message : 'Тестовый сервис временно недоступен. Повторите попытку.' }, error instanceof DemoError ? error.status : 503);
    }
  };
}
