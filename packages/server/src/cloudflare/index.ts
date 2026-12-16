import { refused } from '../answers'
import { createHandler } from '../handler'
import { inFolder } from '../storage/folder'
import type { Auth, Settings } from '../types/index'
import { cloudflareAccess } from './access'
import { r2Storage } from './r2'

export { cloudflareAccess } from './access'
export { r2Storage, type R2Bucket, type R2Listing, type R2Object } from './r2'

/** A preview keeps to a folder named for its address: `feat-x.curlytail.pages.dev` → `feat-x`. */
export function previewFolder(request: Request, env: Settings): string {
  return env.STUDIO_PREVIEW === 'true' ? new URL(request.url).hostname.split('.')[0] : ''
}

export interface PagesContext {
  request: Request
  env: Settings
  next: () => Promise<Response>
}

export function cloudflarePages({
  auth = cloudflareAccess({ teamDomain: (env) => env.ACCESS_TEAM_DOMAIN, audience: (env) => env.ACCESS_AUD }),
  bucket = 'LIBRARIES',
}: { auth?: Auth; bucket?: string } = {}) {
  const handle = createHandler({ auth })
  // _routes.json sends only the server's paths here; should it send more, the page is as locked as the API.
  const lockedPage = (env: Settings, next: () => Promise<Response>) => async (request: Request) =>
    (await auth(request, env)) ? next() : refused(auth)
  return ({ request, env, next }: PagesContext) =>
    handle(request, { storage: inFolder(r2Storage(env[bucket]), previewFolder(request, env)), env, page: lockedPage(env, next) })
}
