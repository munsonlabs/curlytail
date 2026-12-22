import type { IncomingMessage, ServerResponse } from 'node:http'
import { getRequestListener } from '@hono/node-server'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { streamAnswer, wantsProgress } from '../stream'
import type { JsonHandlers, JsonRoutesOptions } from '../types'

type Refused = 400 | 401 | 403 | 404 | 409 | 422

const refusedWith = (error: unknown): Refused | undefined => {
  const status = (error as { status?: unknown } | undefined)?.status
  return typeof status === 'number' && status >= 400 && status < 500 ? (status as Refused) : undefined
}

/**
 * Routes as a Hono app, each a POST from a JSON body to a JSON answer: `{ '/api/ask': (body, signal) => answer }`. Its
 * answer goes back as JSON, a throw as `{ error }` (500, or the 4xx its `status` says: what the caller got wrong), and a
 * request closed early as 499, its `signal` aborting whatever the handler started (a `claude` process, say).
 */
export function jsonRoutes(handlers: JsonHandlers, { maxBodyBytes = 1024 * 1024, label = 'curlytail-ai' }: JsonRoutesOptions = {}): Hono {
  const app = new Hono()
  app.use('*', bodyLimit({ maxSize: maxBodyBytes, onError: (c) => c.json({ error: 'Request body too large' }, 413) }))
  app.use('*', async (c, next) => {
    if (c.req.method === 'POST' && !c.req.header('content-type')?.startsWith('application/json'))
      return c.json({ error: 'Send JSON: Content-Type must be application/json' }, 415)
    await next()
  })
  for (const [path, handle] of Object.entries(handlers)) {
    app.post(path, async (c) => {
      const signal = c.req.raw.signal
      const body: unknown = await c.req.json().catch(() => undefined)
      if (body === undefined) return c.json({ error: 'The request isn’t JSON' }, 400)
      const failed = (error: unknown) => {
        const message = error instanceof Error ? error.message : String(error)
        if (!refusedWith(error)) console.error(`[${label}] ${message}`)
        return { error: message }
      }
      if (wantsProgress(c)) {
        return streamAnswer(c, (progress) =>
          Promise.resolve()
            .then(() => handle(body, signal, (fields) => void progress(fields)))
            .then(
              (value) => ({ answer: value }),
              (error) => (signal.aborted ? undefined : failed(error)),
            ),
        )
      }
      try {
        return c.json(await handle(body, signal, () => {}))
      } catch (error) {
        if (signal.aborted) return new Response(null, { status: 499 })
        return c.json(failed(error), refusedWith(error) ?? 500)
      }
    })
    app.on(['GET', 'PUT', 'DELETE', 'PATCH'], path, (c) => c.body(null, 405))
  }
  return app
}

/**
 * The same routes as Node middleware, `(req, res, next)`: in Vite's dev server, or any server that
 * serves other things too. Anything that isn't one of its paths goes to `next`.
 */
export function jsonMiddleware(handlers: JsonHandlers, options?: JsonRoutesOptions) {
  const listen = getRequestListener(jsonRoutes(handlers, options).fetch)
  return (req: IncomingMessage, res: ServerResponse, next: () => void) =>
    Object.hasOwn(handlers, new URL(req.url ?? '/', 'http://localhost').pathname) ? listen(req, res) : next()
}
