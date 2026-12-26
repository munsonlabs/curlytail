import { bodyWithin } from './wire'
import { accessOf } from './access/access'
import type { ListSetting } from './auth/listSetting'
import { checkRole } from './access/check'
import { answerError, notHere, notSaidJson, refused, sayJson, tooLarge } from './answers'
import { answerPreflight, originsIn, withCors } from './cors'
import { isOpenPath, isServerPath } from './paths'
import { checkedModules, moduleServices, mountPublished, mountRoutes } from './modules/mountModules'
import { mcpRoutes } from './mcp/mcpRoutes'
import { protectedResourceRoutes } from './mcp/protectedResource'
import { createRouter } from './router'
import { accessRoutes } from './routes/access'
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
import type { Auth, Handler, ServerHost, RouteContext, ServerModule, SignedIn, Storage } from './types/index'

const TEN_MB = 10 * 1024 * 1024

export interface HandlerOptions {
  auth: Auth
  // The addresses a studio's page may be served from, answered with CORS.
  origins?: ListSetting
  modules?: readonly ServerModule[]
  // The most a request's body may be, in bytes.
  bodyLimit?: number
}

export function createHandler({ auth, origins = [], modules = [], bodyLimit = TEN_MB }: HandlerOptions): Handler {
  if (!(bodyLimit > 0)) throw new Error(`[curlytail] createHandler’s bodyLimit is a number of bytes over 0, not ${bodyLimit}.`)
  const router = createRouter()
  const mounted = checkedModules(modules)
  const services = moduleServices(mounted)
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
  accessRoutes(router)
  libraryRoutes(router, mounted)
  draftingRoutes(router)
  historyRoutes(router)
  imageRoutes(router)
  fontRoutes(router)
  settingsRoutes(router, mounted)
  mountRoutes(router, mounted, services)
  mcpRoutes(router, mounted, services)
  protectedResourceRoutes(router, auth)

  async function answer(request: Request, path: string, host: ServerHost): Promise<Response> {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, originsIn(origins, host.env ?? {}))
    const admitted = isOpenPath(path) ? undefined : await auth(request, host.env ?? {})
    if (admitted === false) return refused(auth, request, host.env ?? {})
    if (admitted && notSaidJson(request)) return sayJson()
    const read = await bodyWithin(request, bodyLimit)
    return read ? answerRoute(read, path, host, admitted) : tooLarge(bodyLimit)
  }

  async function answerRoute(request: Request, path: string, host: ServerHost, admitted?: true | SignedIn): Promise<Response> {
    const route = router.find(request.method, path)
    if (!route) return notHere(request, path)
    const person = admitted === true ? undefined : admitted?.person
    const context: RouteContext = {
      ...host,
      rest: route.rest,
      params: route.params,
      store: storeOf(host.storage),
      ...(person && { person }),
      ...(admitted && { access: accessOf(admitted) }),
    }
    await checkRole(route.role, context)
    return route.answer(request, context)
  }

  async function fetch(request: Request, host: ServerHost): Promise<Response | undefined> {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, originsIn(origins, host.env ?? {}))
  }

  return { fetch, routes: router.routes }
}
