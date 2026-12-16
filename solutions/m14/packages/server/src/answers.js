import { ServerError } from './serverError.js'

export const json = (body, status = 200) => Response.json(body, { status })

export const locked = () => json({ error: 'This studio is locked: sign in through its lock.' }, 403)

export const notHere = (request, path) => json({ error: `No ${request.method} ${path} here.` }, 404)

// What failed unexpectedly is told to the log, never to whoever asked: a stack names the server's insides.
export function answerError(error) {
  if (error instanceof ServerError) return json({ error: error.message }, error.status)
  console.error('[curlytail-server]', error)
  return json({ error: 'The server failed; its log says why.' }, 500)
}
