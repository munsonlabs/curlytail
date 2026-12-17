import { type ResponseCache, throughCache } from '@munsonlabs/lastgood'
import { anyOf } from '../auth/anyOf'
import { localOnly } from '../auth/localOnly'
import { refused } from '../answers'
import { isPublishedPath } from '../paths'
import { createHandler } from '../handler'
import { inFolder } from '../storage/folder'
import type { Auth, ServerModule, Settings, Storage } from '../types/index'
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

export function cloudflarePages({
  auth = accessOrThisMachine,
  bucket = 'LIBRARIES',
  folder = (env) => env.STUDIO_FOLDER,
  modules = [],
  edgeCache = cloudflareCache,
}: { auth?: Auth; bucket?: string; folder?: Folder; modules?: readonly ServerModule[]; edgeCache?: () => ResponseCache | undefined } = {}) {
  // The routes are made once an isolate, as the Function loads; each request gets a store of its own, as the next may
  // be in another isolate, and only the bucket's lock is shared.
  const handle = createHandler({ auth, modules })
  // _routes.json sends only the server's paths here; should it send more, the page is as locked as the API.
  const lockedPage = (env: Settings, next: () => Promise<Response>) => async (request: Request) =>
    (await auth(request, env)) ? next() : refused(auth)
  return (context: PagesContext) => {
    const { request, env, next } = context
    const storage = studioStorage(env, { bucket, folder: previewFolder(request, env) || folder })
    const answer = () => handle(request, { storage, env, page: lockedPage(env, next) })
    // What's published goes through the edge, so readers keep their widgets while the studio can't answer.
    const cache = isPublishedPath(new URL(request.url).pathname) ? edgeCache() : undefined
    const waitUntil = context.waitUntil && ((keeping: Promise<unknown>) => context.waitUntil!(keeping))
    return cache ? throughCache(request, answer, cache, { waitUntil }) : answer()
  }
}
