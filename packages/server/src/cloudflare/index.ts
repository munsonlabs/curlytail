import { type ResponseCache, throughCache } from '../cache'
import { notTheServers } from '../answers'
import { anyOf } from '../auth/anyOf'
import { localOnly } from '../auth/localOnly'
import type { ListSetting } from '../auth/listSetting'
import { oidcFromEnv } from '../auth/oidc'
import { type Setting, settingIn } from '../auth/setting'
import { isPublishedPath } from '../paths'
import { createHandler } from '../handler'
import { inFolder } from '../storage/folder'
import type { Auth, Env, ServerHost, ServerModule, Storage } from '../types/index'
import { r2Storage } from './r2'

export { r2Storage, type R2Bucket } from './r2'

function studioStorage(env: Env, bucket: string, folder: Setting): Storage {
  return inFolder(r2Storage(env[bucket]), settingIn(folder, env) ?? '')
}

// Cloudflare's cache at the edge, in a Worker; none anywhere else.
const cloudflareCache = () => (globalThis as { caches?: { default?: ResponseCache } }).caches?.default

// A request's address is what its sender wrote, so a deployed Worker never lets in "this machine": only `wrangler dev`,
// started with LET_IN_THIS_MACHINE set, does.
const thisMachineInDev: Auth = (request, env) => env.LET_IN_THIS_MACHINE === 'true' && localOnly(request, env)

const signedInOrThisMachine = anyOf(thisMachineInDev, oidcFromEnv())

export interface CloudflareOptions {
  auth?: Auth
  bucket?: string
  folder?: Setting
  origins?: ListSetting
  modules?: readonly ServerModule[]
  edgeCache?: () => ResponseCache | undefined
  bodyLimit?: number
}

export interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void
}

// The server alone as a Worker, the studio's page served from any static host. Its routes are made once an isolate, as
// the Worker loads; each request gets a store of its own, as the next may be in another isolate, and only the bucket's
// lock is shared.
export function cloudflareWorker({
  auth = signedInOrThisMachine,
  bucket = 'LIBRARIES',
  folder = (env) => env.STUDIO_FOLDER,
  origins = (env) => env.STUDIO_ORIGINS,
  modules = [],
  edgeCache = cloudflareCache,
  bodyLimit,
}: CloudflareOptions = {}) {
  const handle = createHandler({ auth, origins, modules, bodyLimit })
  async function answer(request: Request, env: Env, waitUntil?: ServerHost['waitUntil']) {
    return (await handle.fetch(request, { storage: studioStorage(env, bucket, folder), env, waitUntil })) ?? notTheServers()
  }
  return {
    fetch(request: Request, env: Env, context?: WorkerContext) {
      // What's published goes through the edge, so readers keep their widgets while the studio can't answer.
      const cache = isPublishedPath(new URL(request.url).pathname) ? edgeCache() : undefined
      const waitUntil = context && ((keeping: Promise<unknown>) => context.waitUntil(keeping))
      const answering = () => answer(request, env, waitUntil)
      return cache ? throughCache(request, answering, cache, { waitUntil }) : answering()
    },
  }
}
