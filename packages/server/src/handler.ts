import { answerError, notHere, notSaidJson, refused, refusedPage, sayJson } from './answers'
import { answerPreflight, withCors } from './cors'
import { isPublishedPath, isServerPath } from './paths'
import { checkedModules, moduleContext, mountPublished, mountRoutes } from './modules/mountModules'
import { createRouter } from './router'
import { draftingRoutes } from './routes/drafting'
import { fontRoutes } from './routes/fonts'
import { healthRoutes } from './routes/health'
import { historyRoutes } from './routes/history'
import { imageRoutes } from './routes/images'
import { libraryRoutes } from './routes/libraries'
import { previewRoutes } from './routes/preview'
import { publishedRoutes } from './routes/published'
import { settingsRoutes } from './routes/settings'
import { uploadedRoutes } from './routes/uploaded'
import { type Store, createStore } from './store/index'
import type { Auth, Handler, Host, HostWithPage, ServerModule, Storage } from './types/index'

export function createHandler({ auth, origins = [], modules = [] }: { auth: Auth; origins?: string[]; modules?: readonly ServerModule[] }): Handler {
  const router = createRouter()
  const mounted = checkedModules(modules)
  const context = moduleContext(mounted)
  // One store for each Storage, so a host whose Storage lasts (Node's) has every request's changes take turns in one queue.
  const stores = new WeakMap<Storage, Store>()
  function storeOf(storage: Storage): Store {
    if (!stores.has(storage)) stores.set(storage, createStore(storage))
    return stores.get(storage)!
  }
  mountPublished(router, mounted, services)
  uploadedRoutes(router)
  previewRoutes(router)
  publishedRoutes(router)
  healthRoutes(router)
  libraryRoutes(router, mounted)
  draftingRoutes(router)
  historyRoutes(router)
  imageRoutes(router)
  fontRoutes(router)
  settingsRoutes(router, mounted)
  mountRoutes(router, mounted, context)

  async function answer(request: Request, path: string, host: Host): Promise<Response> {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, origins)
    if (isPublishedPath(path)) return answerRoute(request, path, host)
    if (!(await auth(request, host.env ?? {}))) return refused(auth)
    if (notSaidJson(request)) return sayJson()
    return answerRoute(request, path, host)
  }

  async function answerRoute(request: Request, path: string, host: Host): Promise<Response> {
    const route = router.find(request.method, path)
    if (!route) return notHere(request, path)
    return route.answer(request, { ...host, rest: route.rest, params: route.params, store: storeOf(host.storage) })
  }

  async function fetch(request: Request, host: Host): Promise<Response | undefined> {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, origins)
  }

  // The page is behind the same lock as the API: only what's published is open.
  const lockedPage = async (request: Request, host: HostWithPage) => ((await auth(request, host.env ?? {})) ? host.page(request) : refusedPage(auth))

  const answerEvery = async (request: Request, host: HostWithPage) => (await fetch(request, host)) ?? lockedPage(request, host)
  return Object.assign(answerEvery, { fetch, routes: router.routes })
}
