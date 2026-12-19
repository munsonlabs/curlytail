import { type ResponseCache, throughCache } from '@munsonlabs/lastgood'
import { anyOf } from '../auth/anyOf'
import { localOnly } from '../auth/localOnly'
import { isPublishedPath } from '../paths'
import { createHandler } from '../handler'
import { inFolder } from '../storage/folder'
import type { Auth, Handler, Host, Origins, ServerModule, Settings, Storage } from '../types/index'
import { cloudflareAccess } from './access'
import { r2Storage } from './r2'

export { cloudflareAccess } from './access'
export { LEASE_MS, r2Storage, type R2Bucket, type R2Listing, type R2Object, type R2PutOptions } from './r2'

/** A preview keeps to a folder named for its address: `feat-x.curlytail.pages.dev` → `feat-x`. */
export function previewFolder(request: Request, env: Settings): string {
  return env.STUDIO_PREVIEW === 'true' ? new URL(request.url).hostname.split('.')[0] : ''
}

type Folder = string | ((env: Settings) => string | undefined)

export function studioStorage(env: Settings, { bucket = 'LIBRARIES', folder }: { bucket?: string; folder?: Folder } = {}): Storage {
  return inFolder(r2Storage(env[bucket]), (typeof folder === 'function' ? folder(env) : folder) ?? '')
}

export interface PagesContext {
  request: Request
  env: Settings
  next: () => Promise<Response>
  waitUntil?: (promise: Promise<unknown>) => void
}

// Cloudflare's cache at the edge, in a Function; none anywhere else.
const cloudflareCache = () => (globalThis as { caches?: { default?: ResponseCache } }).caches?.default

// Pages never hands a deployed Function a request addressed to this machine: only `wrangler pages dev` does.
const accessOrThisMachine = anyOf(localOnly, cloudflareAccess({ teamDomain: (env) => env.ACCESS_TEAM_DOMAIN, audience: (env) => env.ACCESS_AUD }))

export interface CloudflareOptions {
  auth?: Auth
  bucket?: string
  folder?: Folder
  origins?: Origins
  modules?: readonly ServerModule[]
  edgeCache?: () => ResponseCache | undefined
  bodyLimit?: number
}

export interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void
}

type Answered = (handle: Handler, host: Host) => Promise<Response>

// The routes are made once an isolate, as the Function or Worker loads; each request gets a store of its own, as the
// next may be in another isolate, and only the bucket's lock is shared.
function cloudflareServer({
  auth = accessOrThisMachine,
  bucket = 'LIBRARIES',
  folder = (env) => env.STUDIO_FOLDER,
  origins = (env) => env.STUDIO_ORIGINS,
  modules = [],
  edgeCache = cloudflareCache,
  bodyLimit,
}: CloudflareOptions) {
  const handle = createHandler({ auth, origins, modules, bodyLimit })
  return (request: Request, env: Settings, answered: Answered, waitUntil?: (keeping: Promise<unknown>) => void) => {
    const storage = studioStorage(env, { bucket, folder: previewFolder(request, env) || folder })
    const answer = () => answered(handle, { storage, env })
    // What's published goes through the edge, so readers keep their widgets while the studio can't answer.
    const cache = isPublishedPath(new URL(request.url).pathname) ? edgeCache() : undefined
    return cache ? throughCache(request, answer, cache, { waitUntil }) : answer()
  }
}

export function cloudflarePages(options: CloudflareOptions = {}) {
  const serve = cloudflareServer(options)
  return (context: PagesContext) => {
    const { request, env, next } = context
    // Called on the context, as Cloudflare's needs it.
    const waitUntil = context.waitUntil && ((keeping: Promise<unknown>) => context.waitUntil!(keeping))
    // `_routes.json` sends only the server's paths here; sent every path, the page is behind the same lock as the API.
    return serve(request, env, (handle, host) => handle(request, { ...host, page: next }), waitUntil)
  }
}

const notTheServers = () =>
  Response.json({ error: 'This server answers /api/ and /published/; the studio is served from its own address.' }, { status: 404 })

// The server alone as a Worker, the studio's page served from any static host.
export function cloudflareWorker(options: CloudflareOptions = {}) {
  const serve = cloudflareServer(options)
  return {
    fetch: (request: Request, env: Settings, context?: WorkerContext) =>
      serve(
        request,
        env,
        async (handle, host) => (await handle.fetch(request, host)) ?? notTheServers(),
        context && ((keeping) => context.waitUntil(keeping)),
      ),
  }
}
