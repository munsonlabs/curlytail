import { bodyWithin } from '@munsonlabs/thinwire'
import { accessOf } from './access/access'
import { checkRole } from './access/check'
import { answerError, notHere, notSaidJson, refused, refusedPage, sayJson, tooLarge } from './answers'
import { answerPreflight, originsIn, withCors } from './cors'
import { isPublishedPath, isServerPath } from './paths'
import { checkedModules, moduleContext, mountPublished, mountRoutes } from './modules/mountModules'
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
import type { Auth, Handler, Host, HostWithPage, Origins, RouteContext, ServerModule, SignedIn, Storage } from './types/index'

const TEN_MB = 10 * 1024 * 1024

export interface HandlerOptions {
  auth: Auth
  origins?: Origins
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

  async function answer(request: Request, path: string, host: Host): Promise<Response> {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, originsIn(origins, host.env ?? {}))
    const admitted = isPublishedPath(path) ? undefined : await auth(request, host.env ?? {})
    if (admitted === false) return refused(auth)
    if (admitted && notSaidJson(request)) return sayJson()
    const read = await bodyWithin(request, bodyLimit)
    return read ? answerRoute(read, path, host, admitted) : tooLarge(bodyLimit)
  }

  async function answerRoute(request: Request, path: string, host: Host, admitted?: true | SignedIn): Promise<Response> {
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

  async function fetch(request: Request, host: Host): Promise<Response | undefined> {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, originsIn(origins, host.env ?? {}))
  }

  // The page is behind the same lock as the API: only what's published is open.
  const lockedPage = async (request: Request, host: HostWithPage) => ((await auth(request, host.env ?? {})) ? host.page(request) : refusedPage(auth))

  const answerEvery = async (request: Request, host: HostWithPage) => (await fetch(request, host)) ?? lockedPage(request, host)
  return Object.assign(answerEvery, { fetch, routes: router.routes })
}
