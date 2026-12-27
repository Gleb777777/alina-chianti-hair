// Cloudflare serves the public preview; Netlify keeps isolated demo sessions.
// The upstream is fixed, never selected by a visitor. No account credentials pass through.
export function createDemoProxy(enabled, send = fetch) {
  return async request => {
    const reject = (error, status) => Response.json({ error }, { status, headers: { 'Cache-Control': 'private, no-store' } });
    if (!enabled) return reject('Тестовая версия здесь отключена.', 404);
    const url = new URL(request.url);
    if (request.headers.get('origin') && request.headers.get('origin') !== url.origin) return reject('Недопустимый источник запроса.', 403);
    if (!['GET', 'POST'].includes(request.method) || !/^\/api\/demo\/(quote|orders(?:\/[a-f0-9-]{36}(?:\/(payment|status|shipment|deadline|collection))?)?)$/.test(url.pathname)) return reject('Страница не найдена.', 404);
    const token = request.headers.get('X-Demo-Session') || '';
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(token)) return reject('Обновите страницу для начала теста.', 401);
    const headers = { 'X-Demo-Session': token };
    let body;
    if (request.method === 'POST') {
      if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return reject('Ожидается JSON-запрос.', 415);
      const reader = request.body?.getReader(); const chunks = []; let size = 0;
      if (reader) while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 32768) { await reader.cancel(); return reject('Слишком большой запрос.', 413); }
        chunks.push(value);
      }
      body = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
      headers['Content-Type'] = 'application/json';
    }
    try {
      const response = await send(`https://deploy-preview-1--alina-chianti.netlify.app${url.pathname}`, {
        method: request.method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(9000),
      });
      if (response.status >= 300 && response.status < 400) return reject('Тестовый сервис временно недоступен. Повторите попытку.', 503);
      return new Response(response.body, { status: response.status, headers: {
        'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow',
      } });
    } catch { return reject('Тестовый сервис временно недоступен. Повторите попытку.', 503); }
  };
}
