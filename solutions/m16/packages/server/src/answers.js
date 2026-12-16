import { ServerError } from '@curlytail/sdk/server'

export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers })

const locked = () =>
  json({ error: "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in." }, 403)

const askedToSignIn = (asksFor) => json({ error: 'This studio is locked: send its token to come in.' }, 401, { 'WWW-Authenticate': asksFor })

/** A lock that says what it wants is asked again (401); one with nothing to send, Access in front, is refused (403). */
export const refused = (auth) => (auth.asksFor ? askedToSignIn(auth.asksFor) : locked())

// A browser sends any site's POST of text or a form without asking first: one that changes something must say it's JSON.
export const notSaidJson = (request) => request.method === 'POST' && !request.headers.get('content-type')?.startsWith('application/json')

export const sayJson = () => json({ error: 'Send JSON, and say so: Content-Type: application/json.' }, 415)

export const notHere = (request, path) => json({ error: `No ${request.method} ${path} here.` }, 404)

// What failed unexpectedly is told to the log, never to whoever asked: a stack names the server's insides.
export function answerError(error) {
  if (error instanceof ServerError) return json({ error: error.message }, error.status)
  console.error('[curlytail-server]', error)
  return json({ error: 'The server failed; its log says why.' }, 500)
}
