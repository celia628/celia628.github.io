import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { notesApi } from './notes.mjs'

// Run after npm run build. Deploy this process with persistent disk storage;
// a static-only host cannot receive or share visitor notes.
const root = resolve('dist')
const api = notesApi()
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.pdf': 'application/pdf' }
const server = createServer((req, res) => void api(req, res, async () => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    let file = resolve(root, '.' + pathname)
    if (!file.startsWith(root + sep) && file !== root) { res.writeHead(403); res.end(); return }
    if (!extname(file)) file = resolve(root, 'index.html')
    const info = await stat(file)
    if (!info.isFile()) throw Error('Not found')
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' })
    res.end(req.method === 'HEAD' ? undefined : await readFile(file))
  } catch { res.writeHead(404); res.end('Not found') }
}))
server.listen(Number(process.env.PORT || 5173), process.env.HOST || '127.0.0.1', () => console.log('Portfolio and visitor notes server ready.'))
