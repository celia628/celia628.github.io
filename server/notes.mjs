import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { randomUUID, timingSafeEqual } from 'node:crypto'

// This file is outside public/dist: private notes must never be static assets.
export function notesApi({ file = process.env.NOTES_DATA_FILE || resolve('.local-preview/guestbook.json'), adminToken = process.env.NOTES_ADMIN_TOKEN } = {}) {
  let writes = Promise.resolve()
  const attempts = new Map()
  const read = async () => {
    try { return JSON.parse(await readFile(file, 'utf8')) }
    catch (error) { if (error.code === 'ENOENT') return []; throw error }
  }
  return async (req, res, next = () => {}) => {
    const url = new URL(req.url, 'http://localhost')
    if (!['/api/notes', '/api/notes/admin'].includes(url.pathname)) return next()
    const reply = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify(body))
    }
    try {
      if (url.pathname.endsWith('/admin')) {
        const supplied = Buffer.from(req.headers.authorization || '')
        const expected = Buffer.from(`Bearer ${adminToken || ''}`)
        if (!adminToken || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return reply(401, { error: 'Unauthorized' })
        if (req.method !== 'GET') return reply(405, { error: 'Method not allowed' })
        return reply(200, { notes: await read() })
      }
      if (req.method === 'GET') {
        const notes = await read()
        const publicIds = new Set(notes.filter(n => n.visibility === 'public' && !n.parentId).map(n => n.id))
        return reply(200, { notes: notes.filter(n => n.visibility === 'public' && (!n.parentId || publicIds.has(n.parentId))).map(({ visibility, ...note }) => note) })
      }
      if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' })
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return reply(403, { error: '请从作品集页面提交留言。' })
      if (!req.headers['content-type']?.startsWith('application/json')) return reply(415, { error: '请使用留言表单。' })
      const now = Date.now(), ip = req.socket.remoteAddress || 'unknown'
      for (const [key, value] of attempts) if (now - value.start > 60000) attempts.delete(key)
      const attempt = attempts.get(ip) || { start: now, count: 0 }
      if (++attempt.count > 10) return reply(429, { error: '留言有点密集，请一分钟后再试。' })
      attempts.set(ip, attempt)
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (Buffer.byteLength(body) > 12000) return reply(413, { error: '留言太长了，请缩短后重试。' })
      }
      let input
      try { input = JSON.parse(body) } catch { return reply(400, { error: '留言格式不正确。' }) }
      if (!input || typeof input !== 'object' || typeof input.message !== 'string' || typeof input.name !== 'string') return reply(400, { error: '请填写留言内容。' })
      const name = input.name.trim() || '一位访客', message = input.message.trim()
      if (!message || message.length > 1000 || name.length > 40) return reply(400, { error: '名字最多 40 字，留言需要 1–1000 字。' })
      if (!['cream','blush','sage','blue'].includes(input.color) || !['public','private'].includes(input.visibility)) return reply(400, { error: '请选择便签颜色和可见范围。' })
      if (input.parentId !== undefined && typeof input.parentId !== 'string') return reply(400, { error: '回复目标不正确。' })
      const note = { id: randomUUID(), name, message, color: input.color, visibility: input.visibility, createdAt: new Date().toISOString(), parentId: input.parentId || null }
      // Serialize the entire read-modify-write so simultaneous visitors cannot overwrite each other.
      const write = writes.then(async () => {
        const notes = await read()
        if (notes.length >= 10000) throw Object.assign(Error('留言架暂时已满，请稍后再来。'), { status: 503 })
        if (note.parentId && !notes.some(n => n.id === note.parentId && n.visibility === 'public' && !n.parentId)) throw Object.assign(Error('这条留言已不可回复。'), { status: 400 })
        notes.unshift(note)
        await mkdir(dirname(file), { recursive: true })
        await writeFile(file + '.tmp', JSON.stringify(notes, null, 2), { mode: 0o600 })
        await rename(file + '.tmp', file)
      })
      writes = write.catch(() => {})
      await write
      return reply(201, { id: note.id })
    } catch (error) {
      reply(error.status || 500, { error: error.status ? error.message : '暂时无法保存，请稍后再试。' })
    }
  }
}

export function notesPlugin() {
  return { name: 'visitor-notes', configureServer(server) { server.middlewares.use(notesApi()) }, configurePreviewServer(server) { server.middlewares.use(notesApi()) } }
}
