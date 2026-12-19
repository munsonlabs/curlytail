import { type ListSetting, listIn } from './auth/listSetting'
import { isPublishedPath } from './paths'
import type { Env } from './types/index'

// Apps read what's published from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

const STUDIO_ASKS = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Max-Age': '600',
}

export const originsIn = (origins: ListSetting, env: Env): string[] => listIn(origins, env).map((origin) => origin.replace(/\/+$/, ''))

function corsFor(request: Request, path: string, origins: string[]): Record<string, string> {
  if (isPublishedPath(path)) return OPEN_TO_APPS
  const origin = request.headers.get('origin')
  return origin && origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}
}

export function answerPreflight(request: Request, path: string, origins: string[]): Response {
  const allowed = corsFor(request, path, origins)
  if (isPublishedPath(path)) return new Response(null, { status: 204, headers: { ...allowed, 'Access-Control-Allow-Methods': 'GET' } })
  return new Response(null, { status: 204, headers: allowed['Access-Control-Allow-Origin'] ? { ...allowed, ...STUDIO_ASKS } : {} })
}

// Set on a copy, as a route's own Response may have headers that can't be changed: a redirect's, or one fetched.
export function withCors(response: Response, request: Request, path: string, origins: string[]): Response {
  const cors = Object.entries(corsFor(request, path, origins))
  if (!cors.length) return response
  const answered = new Response(response.body, response)
  for (const [name, value] of cors) answered.headers.set(name, value)
  return answered
}
