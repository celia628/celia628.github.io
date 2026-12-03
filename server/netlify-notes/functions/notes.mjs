const origin = 'https://celia628.github.io';
const upstream = 'https://celia-portfolio-notes.jaxxi628.workers.dev/api/notes';
export const config = { path: '/api/notes' };

// Forward to the existing Worker; this gateway has no database credentials,
// migration, delete operation, or automatic POST retry.
export default async function notes(request) {
  const caller = request.headers.get('origin');
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' };
  if (caller === origin) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
  const error = (status, message) => new Response(JSON.stringify({ error: message }), { status, headers });
  if (caller && caller !== origin) return error(403, '请从作品集页面访问。');
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (!['GET', 'POST'].includes(request.method)) return error(405, '不支持此操作。');
  let body;
  if (request.method === 'POST') {
    if (caller !== origin) return error(403, '请从作品集页面提交。');
    if (!request.headers.get('content-type')?.startsWith('application/json')) return error(415, '请使用留言表单。');
    const reader = request.body?.getReader();
    if (!reader) return error(400, '请填写留言。');
    const parts = []; let length = 0;
    while (true) {
      const { value, done } = await reader.read(); if (done) break;
      length += value.byteLength;
      if (length > 12000) { await reader.cancel(); return error(413, '留言太长了。'); }
      parts.push(value);
    }
    body = await new Blob(parts).text();
  }
  try {
    const result = await fetch(upstream, { method: request.method, headers: { Origin: origin, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(15000), redirect: 'error' });
    if (!result.headers.get('content-type')?.includes('application/json')) return error(502, '留言服务暂时无法连接。请保留文字，稍后查看是否已发送成功。');
    return new Response(await result.text(), { status: result.status, headers });
  } catch {
    return error(502, '留言服务暂时无法连接。请保留文字，稍后查看是否已发送成功。');
  }
}
