import { ServerError } from '@curlytail/sdk/server'
import type { Auth } from './types/index'

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers })

export const locked = () =>
  json({ error: "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in." }, 403)

const askedToSignIn = (asksFor: string) =>
  json({ error: 'This studio is locked: send its password or token to come in.' }, 401, { 'WWW-Authenticate': asksFor })

export const refused = (auth: Auth) => (auth.asksFor ? askedToSignIn(auth.asksFor) : locked())

// A browser sends any site's POST of text or a form without asking first: one that changes something must say it's JSON.
export const notSaidJson = (request: Request) => request.method === 'POST' && !request.headers.get('content-type')?.startsWith('application/json')

export const sayJson = () => json({ error: 'Send JSON, and say so: Content-Type: application/json.' }, 415)

export const notHere = (request: Request, path: string) => json({ error: `No ${request.method} ${path} here.` }, 404)

// What failed unexpectedly is told to the log, never to whoever asked: a stack names the server's insides.
export function answerError(error: unknown): Response {
  if (error instanceof ServerError) return json({ error: error.message }, error.status)
  console.error('[curlytail-server]', error)
  return json({ error: 'The server failed; its log says why.' }, 500)
}
