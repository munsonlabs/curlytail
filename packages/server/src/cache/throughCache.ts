import { copyToKeep, keptCopy, neverChanges } from './keptCopy'
import type { ResponseCache, ThroughCacheOptions } from './types'

// How long the edge keeps a copy of an answer that can change, to serve when the origin can't answer.
const A_WEEK = 7 * 24 * 60 * 60

const keepable = (response: Response) => response.status === 200 && !/\bno-store\b/.test(response.headers.get('Cache-Control') ?? '')

// An answer that says it never changes (`immutable`) is served from the cache once it's there; any other is asked
// for fresh, its last good answer kept and served only when asking fails (it throws, or answers 5xx). An answer that
// isn't a good one (a 404, say) is never kept, nor served in place of one.
export async function throughCache(
  request: Request,
  answer: () => Promise<Response>,
  cache: ResponseCache,
  { waitUntil }: ThroughCacheOptions = {},
): Promise<Response> {
  if (request.method !== 'GET') return answer()
  const hit = await cache.match(request)
  if (hit && neverChanges(hit)) return hit
  let response: Response
  try {
    response = await answer()
  } catch (error) {
    if (hit) return keptCopy(hit)
    throw error
  }
  if (response.status >= 500) return hit ? keptCopy(hit) : response
  if (keepable(response)) {
    const keeping = cache.put(request, copyToKeep(response, A_WEEK))
    if (waitUntil) waitUntil(keeping)
    else await keeping
  }
  return response
}
