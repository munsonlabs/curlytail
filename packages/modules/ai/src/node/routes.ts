import type { IncomingMessage, ServerResponse } from 'node:http'
import { type JsonHandler, type JsonHandlers, jsonMiddleware, jsonRoutes } from '@munsonlabs/ghostwriter'
import { CALLS, type CallName } from '../calls'
import { type Log, loggedRoutes } from './activity'
import { generateBlock } from './blocks'
import { generate } from './generate'
import { currentAi } from './models'
import { generateLayout } from './layout'
import { makeSample } from './sample'
import { extractTheme } from './theme'
import { type AiTools, defaultTools } from './tools'
import { generateWidgets } from './widgets'

type Route = (
  body: never,
  signal: AbortSignal | undefined,
  progress: ((fields: { step: string }) => void) | undefined,
  tools: AiTools,
) => Promise<unknown>

// Each of the AI's calls, by the name the studio asks it by.
const ANSWERS: Record<CallName, Route> = {
  generate,
  generateWidgets,
  extractTheme,
  generateSample: makeSample,
  generateLayout,
  generateBlock,
}

export interface AiRoutesOptions {
  // Routes a server adds beside the AI's own (a build with no studio open, say).
  routes?: JsonHandlers
  // Where each request is said as it comes, a line at a time.
  log?: Log
  tools?: Partial<AiTools>
}

// Every route the AI answers, at its path, asked with `tools` (the AI answering and sitereader by default).
export function aiRoutes({ routes, log, tools }: AiRoutesOptions = {}): JsonHandlers {
  const using = { ...defaultTools, ...tools }
  const own = Object.fromEntries(
    Object.entries(ANSWERS).map(([name, answer]) => [
      CALLS[name as CallName],
      ((body, signal, progress) => answer(body as never, signal, progress, using)) as JsonHandler,
    ]),
  )
  const all = { ...own, ...routes }
  return log ? loggedRoutes(all, log) : all
}

// The largest request taken: the kit described, its schema, and a picture or two.
const OPTIONS = { maxBodyBytes: 20 * 1024 * 1024, label: 'curlytail-ai' }

// The routes as a Hono app, each a POST taking only JSON, so no other site can run a model on your login, and a
// request closed early stopping it.
export const createAiApp = (options?: AiRoutesOptions) => jsonRoutes(aiRoutes(options), OPTIONS)

// The routes as Node middleware, `(req, res, next)`: in Vite's dev server, or a server that serves the studio too. It
// answers `GET /api/ping` with which AI it asks, so the studio knows it has one of its own.
export function createAiMiddleware(options?: AiRoutesOptions) {
  const answer = jsonMiddleware(aiRoutes(options), OPTIONS)
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.method !== 'GET' || new URL(req.url ?? '/', 'http://localhost').pathname !== '/api/ping') return answer(req, res, next)
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true, ai: currentAi().id }))
  }
}

// The routes a server answers, for its ping.
export const routeNames = (options?: AiRoutesOptions) => Object.keys(aiRoutes(options))
