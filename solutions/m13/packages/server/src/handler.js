import { allowApps, readPublished, writePublished } from './routes/published.js'

const json = (body, status = 200) => Response.json(body, { status })

/**
 * The server, for a host to hand each request to: `handle(request, { storage, page })`. `/published/` is open to any
 * app; everything else needs `auth(request)`, then is the API or, for anything else, the studio's `page`. `storage`
 * keeps files by name: `read(name)` (null when there's none) and `write(name, text)`.
 */
export function createHandler({ auth }) {
  return async (request, { storage, page }) => {
    const url = new URL(request.url)
    const reading = /^\/published\/(.*)$/.exec(url.pathname)
    if (reading) return request.method === 'OPTIONS' ? allowApps() : readPublished(reading[1], storage)
    if (!(await auth(request))) return json({ error: 'This studio is locked: sign in through its lock.' }, 403)
    const publishing = /^\/api\/published\/(.+)$/.exec(url.pathname)
    if (publishing && request.method === 'PUT') return writePublished(publishing[1], request, storage)
    if (url.pathname.startsWith('/api/')) return json({ error: `No ${request.method} ${url.pathname} here.` }, 404)
    return page(request)
  }
}
