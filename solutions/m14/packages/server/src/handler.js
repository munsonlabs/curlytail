import { answerError, locked, notHere } from './answers.js'
import { answerPreflight, withCors } from './cors.js'
import { isPublishedPath, isServerPath } from './paths.js'
import { createRouter } from './router.js'
import { healthRoutes } from './routes/health.js'
import { publishedRoutes } from './routes/published.js'

/**
 * The server, built once: `handler.fetch(request, { storage })` answers its own paths with that request's storage, and
 * nothing (undefined) for any other, for whatever serves the rest. `/published/` is open to any app; the API needs
 * `auth(request)`, and answers CORS only to the studio's `origins`. Called itself, `handler(request, { storage, page })`
 * answers every request, the host's `page` the rest. `handler.routes()` lists what it answers.
 */
export function createHandler({ auth, origins = [] }) {
  const router = createRouter()
  publishedRoutes(router)
  healthRoutes(router)

  async function answer(request, path, host) {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, origins)
    if (!isPublishedPath(path) && !(await auth(request))) return locked()
    const route = router.find(request.method, path)
    if (!route) return notHere(request, path)
    return route.answer(request, { ...host, rest: route.rest })
  }

  async function fetch(request, host) {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, origins)
  }

  const handle = async (request, host) => (await fetch(request, host)) ?? host.page(request)
  return Object.assign(handle, { fetch, routes: router.routes })
}
