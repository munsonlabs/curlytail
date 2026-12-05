import { randomBytes, timingSafeEqual } from 'node:crypto'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { bearerAuth } from 'hono/bearer-auth'
import { cors } from 'hono/cors'

/** Whether a token given matches, in the same time however much of it does, so it can't be guessed a character at a time. */
export const sameToken = (given, token) => {
  const a = Buffer.from(given)
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * `app` (a Hono app, `jsonRoutes`'s say) on this machine, for a web page hosted elsewhere to call: what's behind it
 * runs on your login, so it only listens on 127.0.0.1, wants `token` on every request (`Authorization: Bearer …`), and
 * given `origins`, only answers those sites. A public site calling localhost is allowed through Chrome's local network
 * check; the preflight is answered before the token is asked for.
 */
export function serveLocal({ app, port = 4317, token = randomBytes(18).toString('base64url'), origins = [], ping = {} }) {
  const allowed = (origin) => !origins.length || origins.includes(origin)
  const local = new Hono()

  local.use('*', async (c, next) => {
    const origin = c.req.header('origin')
    if (!allowed(origin)) return c.body(null, 403)
    if (origin) c.header('Access-Control-Allow-Private-Network', 'true')
    await next()
  })
  local.use('*', cors({ origin: (origin) => origin, allowHeaders: ['authorization', 'content-type'], allowMethods: ['GET', 'POST'], maxAge: 600 }))
  local.use(
    '*',
    bearerAuth({
      verifyToken: (given) => sameToken(given, token),
      noAuthenticationHeader: { message: { error: 'Wrong or missing token' } },
      invalidToken: { message: { error: 'Wrong or missing token' } },
    }),
  )

  local.get('/api/ping', (c) => c.json({ ok: true, ...(typeof ping === 'function' ? ping() : ping) }))
  local.route('/', app)

  return new Promise((resolve, reject) => {
    const server = serve({ fetch: local.fetch, port, hostname: '127.0.0.1' }, (listening) =>
      resolve({ server, url: `http://127.0.0.1:${listening.port}`, token }),
    )
    server.once('error', reject)
  })
}
