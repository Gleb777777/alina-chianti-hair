// Local test service. Never deploy this service as a production shop backend.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { createDemoStore, calculateQuote, DemoError } from './demo-store.mjs';

process.env.VITE_CHECKOUT_DEMO = 'true';
const port = Number(process.env.DEMO_PORT || 5173);
const store = createDemoStore(process.env.DEMO_DB || fileURLToPath(new URL('../.demo/orders.sqlite', import.meta.url)));
async function body(req) {
  let value = '';
  for await (const chunk of req) {
    value += chunk;
    if (Buffer.byteLength(value) > 32768) throw new DemoError('Слишком большой запрос.', 413);
  }
  try { return JSON.parse(value || '{}'); } catch { throw new DemoError('Некорректный запрос.'); }
}
const server = await createServer({
  server: { host: '127.0.0.1', port, strictPort: true },
  plugins: [{
    name: 'local-demo-orders',
    configureServer(vite) {
      vite.middlewares.use('/api/demo', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        try {
          const allowed = [`http://127.0.0.1:${port}`, `http://localhost:${port}`];
          if (req.headers.origin && !allowed.includes(req.headers.origin)) throw new DemoError('Недопустимый источник запроса.', 403);
          if (!allowed.some(origin => new URL(origin).host === req.headers.host)) throw new DemoError('Локальный тестовый сервер.', 403);
          const path = new URL(req.url, 'http://localhost').pathname;
          const match = path.match(/^\/orders\/([a-f0-9-]{36})(?:\/(payment|status|shipment|deadline|collection))?$/);
          let result;
          if (path === '/quote' && req.method === 'POST') { const data = await body(req); result = calculateQuote(data.items, data.delivery); }
          else if (path === '/orders' && req.method === 'POST') result = store.create(await body(req));
          else if (path === '/orders' && req.method === 'GET') result = store.list();
          else if (match && !match[2] && req.method === 'GET') result = store.get(match[1]);
          else if (match?.[2] === 'payment' && req.method === 'POST') result = store.pay(match[1], (await body(req)).outcome);
          else if (match?.[2] === 'status' && req.method === 'POST') result = store.advance(match[1], (await body(req)).status);
          else if (match?.[2] === 'shipment' && req.method === 'POST') result = store.shipment(match[1]);
          else if (match?.[2] === 'deadline' && req.method === 'POST') { const data = await body(req); result = store.deadline(match[1], data.days, data.requestId); }
          else if (match?.[2] === 'collection' && req.method === 'POST') result = store.collection(match[1], (await body(req)).method);
          else throw new DemoError('Страница не найдена.', 404);
          res.statusCode = 200;
          res.end(JSON.stringify(result));
        } catch (error) {
          res.statusCode = error instanceof DemoError ? error.status : 500;
          res.end(JSON.stringify({ error: error instanceof DemoError ? error.message : 'Не удалось сохранить тестовый заказ. Попробуйте ещё раз.' }));
          if (!(error instanceof DemoError)) console.error(error);
        }
      });
    },
  }],
});
await server.listen();
console.log(`Тестовый магазин: http://127.0.0.1:${port}/\nТестовые заказы: http://127.0.0.1:${port}/test-orders`);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await server.close(); store.close(); process.exit(0); });
