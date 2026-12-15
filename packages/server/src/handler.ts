import { allowApps, readPublished, writePublished } from './routes/published'
import type { Auth, Host, Storage } from './types/index'

const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers })

const locked = () =>
  json({ error: "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in." }, 403)

async function api(request: Request, url: URL, storage: Storage) {
  if (url.pathname === '/api/health') return json({ ok: true, storage: await storage.answers() })
  const publishing = /^\/api\/published\/(.+)$/.exec(url.pathname)
  if (publishing && request.method === 'PUT') return writePublished(publishing[1], request, storage)
  return json({ error: `No ${request.method} ${url.pathname} here.` }, 404)
}

/** /published/ is open to apps; everything else needs `auth`, then is the API or the page. */
export function createHandler({ auth }: { auth: Auth }) {
  return async (request: Request, { storage, env = {}, page }: Host): Promise<Response> => {
    const url = new URL(request.url)
    const reading = /^\/published\/(.*)$/.exec(url.pathname)
    if (reading) return request.method === 'OPTIONS' ? allowApps() : readPublished(reading[1], storage)
    if (!(await auth(request, env))) return locked()
    if (url.pathname.startsWith('/api/')) return api(request, url, storage)
    return page(request)
  }
}
