import { gzipped, withETag } from '@munsonlabs/thinwire'
import { isPublishedPath } from '../paths'

// What every reader's app asks for again and again: tagged, so one unchanged is a 304, and gzipped where it's asked for.
export async function leanWhenPublished(request: Request, response: Response): Promise<Response> {
  if (!isPublishedPath(new URL(request.url).pathname)) return response
  return gzipped(request, await withETag(request, response))
}
