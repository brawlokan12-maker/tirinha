// A small web server for the playground, so `npm run playground` needs only Node. It answers only to this computer.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url)),
  port = Number(process.env.PORT ?? 8765)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ttf': 'font/ttf'
}
createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://127.0.0.1'),
      file = normalize(join(root, decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : ''))
    if (
      !file.startsWith(root) ||
      file
        .slice(root.length)
        .split(sep)
        .some(part => part.startsWith('.'))
    )
      throw new Error('Not served')
    const body = await readFile(file)
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body)
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
  }
})
  .on('error', e => {
    console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Choose another one with the PORT variable.` : e.message)
    process.exitCode = 1
  })
  .listen(port, '127.0.0.1', () => console.log(`tirinha playground: http://127.0.0.1:${port}`))
