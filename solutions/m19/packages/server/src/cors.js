import { isPublishedPath } from './paths.js'

// Apps read what's published from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

const STUDIO_ASKS = { 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'authorization, content-type' }

/** What's published, to any address; the API, only to the studio's own `origins`, and to no other. */
function corsFor(request, path, origins) {
  if (isPublishedPath(path)) return OPEN_TO_APPS
  const origin = request.headers.get('origin')
  return origin && origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}
}

/** The answer to a browser asking, before it sends, whether this address may. */
export function answerPreflight(request, path, origins) {
  const allowed = corsFor(request, path, origins)
  if (isPublishedPath(path)) return new Response(null, { status: 204, headers: { ...allowed, 'Access-Control-Allow-Methods': 'GET' } })
  return new Response(null, { status: 204, headers: allowed['Access-Control-Allow-Origin'] ? { ...allowed, ...STUDIO_ASKS } : {} })
}

export function withCors(response, request, path, origins) {
  for (const [name, value] of Object.entries(corsFor(request, path, origins))) response.headers.set(name, value)
  return response
}
