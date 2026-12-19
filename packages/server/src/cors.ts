import { isPublishedPath } from './paths'
import type { Origins, Settings } from './types/index'

// Apps read what's published from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

const STUDIO_ASKS = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Max-Age': '600',
}

export function originsIn(origins: Origins, env: Settings): string[] {
  const listed = typeof origins === 'function' ? origins(env) : origins
  return (typeof listed === 'string' ? listed.split(',') : (listed ?? [])).map((origin) => origin.trim().replace(/\/+$/, '')).filter(Boolean)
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
