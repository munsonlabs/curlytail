import { copyToKeep, keptCopy, neverChanges } from './keptCopy'
import type { ResponseCache, ThroughCacheOptions } from './types'

const A_WEEK = 7 * 24 * 60 * 60

const keepable = (response: Response) => response.status === 200 && !/\bno-store\b/.test(response.headers.get('Cache-Control') ?? '')

export function throughCache(
  request: Request,
  answer: () => Promise<Response>,
  cache: ResponseCache,
  options?: ThroughCacheOptions,
): Promise<Response>
export function throughCache(
  request: Request,
  answer: () => Promise<Response | undefined>,
  cache: ResponseCache,
  options?: ThroughCacheOptions,
): Promise<Response | undefined>
// An answer that says it never changes (`immutable`) is served from the cache once it's there; any other is asked
// for fresh, its last good answer kept and served only when asking fails (it throws, or answers 5xx). An answer that
// isn't a good one (a 404, say) is never kept, nor served in place of one.
export async function throughCache(
  request: Request,
  answer: () => Promise<Response | undefined>,
  cache: ResponseCache,
  { waitUntil, keptFor = A_WEEK }: ThroughCacheOptions = {},
): Promise<Response | undefined> {
  if (request.method !== 'GET') return answer()
  const hit = await cache.match(request)
  if (hit && neverChanges(hit)) return hit
  let response: Response | undefined
  try {
    response = await answer()
  } catch (error) {
    if (hit) return keptCopy(hit)
    throw error
  }
  if (!response) return undefined
  if (response.status >= 500) return hit ? keptCopy(hit) : response
  if (keepable(response)) {
    const keeping = cache.put(request, copyToKeep(response, keptFor))
    if (waitUntil) waitUntil(keeping)
    else await keeping
  }
  return response
}
