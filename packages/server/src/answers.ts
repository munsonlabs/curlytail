import { ServerError } from '@curlytail/sdk/server'

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers })

export const locked = () =>
  json({ error: "This studio is locked, and this request didn't come through its lock: open the studio's address to sign in." }, 403)

export const notHere = (request: Request, path: string) => json({ error: `No ${request.method} ${path} here.` }, 404)

// What failed unexpectedly is told to the log, never to whoever asked: a stack names the server's insides.
export function answerError(error: unknown): Response {
  if (error instanceof ServerError) return json({ error: error.message }, error.status)
  console.error('[curlytail-server]', error)
  return json({ error: 'The server failed; its log says why.' }, 500)
}
