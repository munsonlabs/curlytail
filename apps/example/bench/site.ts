import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
}

// As the app's `_headers` say on its host: a file under a hashed name is kept for good, anything else asked again.
const keptForGood = (path: string) => /^\/(assets|chunks|pictures)\//.test(path) || /^\/curlytail\/[0-9a-f]{12}\//.test(path)

const PICTURES = 'https://picsum.photos/'
const TIDES = 'https://tides.example.com/'

// The tide widget's feed, answered here as slowly as a busy one, so what a widget does while its fetch is out shows.
const TIDES_AFTER_MS = 1500
const tides = (): Promise<Buffer> =>
  new Promise((answer) => setTimeout(() => answer(Buffer.from(JSON.stringify({ high: '06:12', low: '12:40' }))), TIDES_AFTER_MS))

// The samples' pictures, at the size each address asks (`seed/<name>/<width>/<height>`), served here so nothing
// leaves the machine and the browser's cache still works (routing a request in Playwright turns it off).
function picture(path: string): Buffer {
  const [width = '400', height = '300'] = path.split('/').slice(-2)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#8aa"/></svg>`
  return Buffer.from(svg)
}

// Its install's app.json names the bench's studio, and the samples' pictures and tides are this site's.
export async function startSite(folder: string, studio: string): Promise<{ address: string; close: () => Promise<void> }> {
  let address = ''
  const read = (path: string): Promise<Buffer> => {
    if (path.startsWith('/pictures/')) return Promise.resolve(picture(path))
    if (path.startsWith('/tides/')) return tides()
    return readFile(join(folder, path)).then((file) => {
      if (path === '/curlytail/app.json') return Buffer.from(JSON.stringify({ ...JSON.parse(file.toString()), studio }))
      if (path.startsWith('/samples/'))
        return Buffer.from(file.toString().replaceAll(PICTURES, `${address}/pictures/`).replaceAll(TIDES, `${address}/tides/`))
      return file
    })
  }
  const server = createServer((request, response) => {
    const asked = normalize(decodeURIComponent(new URL(request.url!, 'http://site').pathname))
    const path = asked.endsWith('/') ? `${asked}index.html` : asked
    read(path)
      .then((body) => {
        const type = path.startsWith('/pictures/') ? TYPES['.svg']! : (TYPES[extname(path)] ?? 'application/octet-stream')
        const gzip = /\bgzip\b/.test(request.headers['accept-encoding'] ?? '') && type !== 'application/octet-stream'
        response.writeHead(200, {
          'content-type': type,
          'cache-control': keptForGood(path) ? 'public, max-age=31536000, immutable' : 'no-cache',
          'access-control-allow-origin': '*',
          ...(gzip && { 'content-encoding': 'gzip' }),
        })
        response.end(gzip ? gzipSync(body) : body)
      })
      .catch(() => response.writeHead(404).end())
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return {
    address,
    close: async () => {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
    },
  }
}
