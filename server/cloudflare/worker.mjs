export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGIN || 'https://celia628.github.io';
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' };
    if (origin === allowed) Object.assign(headers, { 'Access-Control-Allow-Origin': allowed, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers });
    if (new URL(request.url).pathname !== '/api/notes') return reply(404, { error: 'Not found' });
    if (origin && origin !== allowed) return reply(403, { error: '请从作品集页面访问。' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      if (request.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM notes ORDER BY createdAt DESC LIMIT 10000').all();
        return reply(200, { notes: results });
      }
      if (request.method !== 'POST') return reply(405, { error: 'Method not allowed' });
      if (origin !== allowed) return reply(403, { error: '请从作品集页面提交。' });
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, { error: '请使用留言表单。' });
      if (env.NOTE_RATE_LIMITER && !(await env.NOTE_RATE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' })).success) return reply(429, { error: '留言有点密集，请一分钟后再试。' });
      const reader = request.body?.getReader();
      if (!reader) return reply(400, { error: '请填写留言。' });
      let size = 0; const parts = [];
      while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 12000) { await reader.cancel(); return reply(413, { error: '留言太长了。' }); } parts.push(value); }
      let input;
      try { input = JSON.parse(await new Blob(parts).text()); } catch { return reply(400, { error: '留言格式不正确。' }); }
      if (!input || typeof input.name !== 'string' || typeof input.message !== 'string') return reply(400, { error: '请填写留言。' });
      const name = input.name.trim() || '一位访客', message = input.message.trim();
      if (!message || message.length > 1000 || name.length > 40 || !['cream','blush','sage','blue'].includes(input.color) || input.visibility !== 'public') return reply(400, { error: '请检查留言内容和便签颜色。' });
      const parentId = input.parentId || null;
      if (parentId && (typeof parentId !== 'string' || !await env.DB.prepare('SELECT id FROM notes WHERE id = ? AND parentId IS NULL').bind(parentId).first())) return reply(400, { error: '这条留言已不可回复。' });
      const id = crypto.randomUUID();
      const result = await env.DB.prepare('INSERT INTO notes (id,name,message,color,createdAt,parentId) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM notes) < 10000').bind(id,name,message,input.color,new Date().toISOString(),parentId).run();
      if (!result.meta.changes) return reply(503, { error: '留言架暂时已满。' });
      return reply(201, { id });
    } catch { return reply(500, { error: '暂时无法保存，请稍后重试。' }); }
  }
};
