import { answerError, notHere, notSaidJson, refused, refusedPage, sayJson } from './answers.js'
import { answerPreflight, withCors } from './cors.js'
import { checkedModules, moduleContext, mountPublished, mountRoutes } from './modules/mountModules.js'
import { isPublishedPath, isServerPath } from './paths.js'
import { createRouter } from './router.js'
import { draftingRoutes } from './routes/drafting.js'
import { healthRoutes } from './routes/health.js'
import { historyRoutes } from './routes/history.js'
import { imageRoutes } from './routes/images.js'
import { libraryRoutes } from './routes/libraries.js'
import { publishedRoutes } from './routes/published.js'
import { uploadedRoutes } from './routes/uploaded.js'
import { createStore } from './store/index.js'

/**
 * The server, built once: `handler.fetch(request, { storage, env })` answers its own paths over that request's
 * storage, and nothing (undefined) for any other. `/published/` is open to any app; the API needs `auth(request, env)`.
 * Called itself, `handler(request, { storage, page })` answers every request, the host's `page` the rest, behind the
 * same lock: only what's published is open. Each of
 * `modules` adds its routes under `/api/<name>/` and what it publishes under `/published/`.
 */
export function createHandler({ auth, origins = [], modules = [] }) {
  const router = createRouter()
  const mounted = checkedModules(modules)
  const context = moduleContext(mounted)
  // One store for each Storage, so where a Storage lasts (Node's), every request's changes take turns in one queue.
  const stores = new WeakMap()
  function storeOf(storage) {
    if (!stores.has(storage)) stores.set(storage, createStore(storage))
    return stores.get(storage)
  }
  mountPublished(router, mounted, context)
  uploadedRoutes(router)
  publishedRoutes(router)
  healthRoutes(router)
  libraryRoutes(router)
  draftingRoutes(router)
  historyRoutes(router)
  imageRoutes(router)
  mountRoutes(router, mounted, context)

  async function answer(request, path, host) {
    if (request.method === 'OPTIONS') return answerPreflight(request, path, origins)
    if (isPublishedPath(path)) return answerRoute(request, path, host)
    if (!(await auth(request, host.env ?? {}))) return refused(auth)
    if (notSaidJson(request)) return sayJson()
    return answerRoute(request, path, host)
  }

  async function answerRoute(request, path, host) {
    const route = router.find(request.method, path)
    if (!route) return notHere(request, path)
    return route.answer(request, { ...host, rest: route.rest, params: route.params, store: storeOf(host.storage) })
  }

  async function fetch(request, host) {
    const path = new URL(request.url).pathname
    if (!isServerPath(path)) return undefined
    const response = await answer(request, path, host).catch(answerError)
    return withCors(response, request, path, origins)
  }

  const lockedPage = async (request, host) => ((await auth(request, host.env ?? {})) ? host.page(request) : refusedPage(auth))

  const handle = async (request, host) => (await fetch(request, host)) ?? lockedPage(request, host)
  return Object.assign(handle, { fetch, routes: router.routes })
}
