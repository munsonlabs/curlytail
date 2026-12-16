import { isPublishedPath } from './paths'

// Apps read what's published from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

const STUDIO_ASKS = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Max-Age': '600',
}

export function corsFor(request: Request, path: string, origins: string[]): Record<string, string> {
  if (isPublishedPath(path)) return OPEN_TO_APPS
  const origin = request.headers.get('origin')
  return origin && origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}
}

export function answerPreflight(request: Request, path: string, origins: string[]): Response {
  const allowed = corsFor(request, path, origins)
  if (isPublishedPath(path)) return new Response(null, { status: 204, headers: { ...allowed, 'Access-Control-Allow-Methods': 'GET' } })
  return new Response(null, { status: 204, headers: allowed['Access-Control-Allow-Origin'] ? { ...allowed, ...STUDIO_ASKS } : {} })
}

export function withCors(response: Response, request: Request, path: string, origins: string[]): Response {
  for (const [name, value] of Object.entries(corsFor(request, path, origins))) response.headers.set(name, value)
  return response
}
