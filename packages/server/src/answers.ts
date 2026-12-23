import { ServerError } from '@curlytail/sdk/server'
import { PATHS } from '@curlytail/sdk/api'
import type { Auth, Env } from './types/index'

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers })

// For a file that never changes: kept by browsers and the edge for a year, never asked for again.
export const CACHED_FOR_GOOD = 'public, max-age=31536000, immutable'

const NOT_THROUGH_THE_AUTH = "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in."
const SIGN_IN = 'This studio is locked: sign in to come in.'

// A 401 points to where a client signs in, where the lock says, as an agent's connector finds its provider by it: the
// metadata for the address asked, as RFC 9728 has a client use only one whose resource is that address.
function asksFor(auth: Auth, request: Request, env: Env): string {
  if (!auth.signInAt?.(env)) return auth.asksFor!
  const metadata = new URL(`${PATHS.protectedResource}${new URL(request.url).pathname}`, request.url)
  return `${auth.asksFor}, resource_metadata="${metadata.href}"`
}

export const refused = (auth: Auth, request: Request, env: Env) =>
  auth.asksFor ? json({ error: SIGN_IN }, 401, { 'WWW-Authenticate': asksFor(auth, request, env) }) : json({ error: NOT_THROUGH_THE_AUTH }, 403)

// A browser sends any site's POST of text or a form without asking first: one that changes something must say it's JSON.
export const notSaidJson = (request: Request) => request.method === 'POST' && !request.headers.get('content-type')?.startsWith('application/json')

export const sayJson = () => json({ error: 'Send JSON, and say so: Content-Type: application/json.' }, 415)

const inWords = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${Math.round(bytes / 104857.6) / 10} MB` : bytes >= 1024 ? `${Math.round(bytes / 1024)} KB` : `${bytes} bytes`

export const tooLarge = (bodyLimit: number) => json({ error: `This request’s body is over ${inWords(bodyLimit)}, the most this studio takes.` }, 413)

export const notHere = (request: Request, path: string) => json({ error: `No ${request.method} ${path} here.` }, 404)

export const nothingPublishedAt = (request: Request) => json({ error: `Nothing is published at ${new URL(request.url).pathname}.` }, 404)

// What the server alone answers for anything but its own paths.
export const notTheServers = () => json({ error: 'This server answers /api/, /mcp and /published/; the studio is served from its own address.' }, 404)

// What failed unexpectedly is told to the log, never to whoever asked: a stack names the server's insides.
export function answerError(error: unknown): Response {
  if (error instanceof ServerError) return json({ error: error.message }, error.status)
  console.error('[curlytail-server]', error)
  return json({ error: 'The server failed; its log says why.' }, 500)
}
