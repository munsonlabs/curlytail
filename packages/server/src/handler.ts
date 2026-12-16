import { answerError, locked, notHere } from './answers'
import { answerPreflight, withCors } from './cors'
import { isPublishedPath, isServerPath } from './paths'
import { createRouter } from './router'
import { healthRoutes } from './routes/health'
import { publishedRoutes } from './routes/published'
import type { Auth, Handler, Host, HostWithPage } from './types/index'

export function createHandler({ auth, origins = [] }: { auth: Auth; origins?: string[] }): Handler {
  const router = createRouter()
  publishedRoutes(router)
  healthRoutes(router)

  async function answer(request: Request, path: string, host: Host): Promise<Response> {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, origins)
    if (!isPublishedPath(path) && !(await auth(request, host.env ?? {}))) return locked()
    const route = router.find(request.method, path)
    if (!route) return notHere(request, path)
    return route.answer(request, { ...host, rest: route.rest })
  }

  async function fetch(request: Request, host: Host): Promise<Response | undefined> {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, origins)
  }

  const answerEvery = async (request: Request, host: HostWithPage) => (await fetch(request, host)) ?? host.page(request)
  return Object.assign(answerEvery, { fetch, routes: router.routes })
}
