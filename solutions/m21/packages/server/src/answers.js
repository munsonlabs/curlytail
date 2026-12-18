import { ServerError } from '@curlytail/sdk/server'

export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers })

const NOT_THROUGH_THE_LOCK = "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in."
const SIGN_IN = 'This studio is locked: send its password or token to come in.'

/** A lock that says what it wants is asked again (401); one with nothing to send, Access in front, is refused (403). */
export const refused = (auth) =>
  auth.asksFor ? json({ error: SIGN_IN }, 401, { 'WWW-Authenticate': auth.asksFor }) : json({ error: NOT_THROUGH_THE_LOCK }, 403)

// A page refused is read by a person, who sees it once they close the browser's login box: a sentence, not JSON.
export const refusedPage = (auth) =>
  new Response(auth.asksFor ? SIGN_IN : NOT_THROUGH_THE_LOCK, {
    status: auth.asksFor ? 401 : 403,
    headers: { 'content-type': 'text/plain; charset=utf-8', ...(auth.asksFor && { 'WWW-Authenticate': auth.asksFor }) },
  })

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
