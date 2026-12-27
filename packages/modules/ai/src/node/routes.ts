import { type JsonHandler, type JsonHandlers, jsonRoutes } from '../own-login'
import { CALLS, type CallName } from '../calls'
import { type Log, loggedRoutes } from './activity'
import { ANSWERS } from './answers'
import { type AiTools, defaultTools } from './tools'

export interface AiRoutesOptions {
  // Routes a server adds beside the AI's own (a build with no studio open, say).
  routes?: JsonHandlers
  // Where each request is said as it comes, a line at a time.
  log?: Log
  tools?: Partial<AiTools>
}

// Every route the AI answers, at its path, asked with `tools` (the AI answering and the site reader by default).
function aiRoutes({ routes, log, tools }: AiRoutesOptions = {}): JsonHandlers {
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

// The routes a server answers, for its ping.
export const routeNames = (options?: AiRoutesOptions) => Object.keys(aiRoutes(options))
