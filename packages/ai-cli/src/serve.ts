import {
  type AiTools,
  type LocalServer,
  type Log,
  buildRoutes,
  createAiApp,
  createBuilder,
  currentAi,
  routeNames,
  serveLocal,
  timed,
} from '@curlytail/ai/node'
import { loadAppInNode } from '@curlytail/builds/node'
import { serverHeaders } from '@curlytail/sdk/login'
import pkg from '../package.json' with { type: 'json' }
import { buildStudio } from './studioClient'

export interface ServeOptions {
  port: number
  token?: string
  // The sites whose pages it answers, and no other.
  origins: string[]
  // The studio it builds libraries for, saving as whoever asked, else as this machine.
  studio?: string
  // The apps a build may load, as their code runs here: any other a library names is refused.
  apps?: string[]
  // A build reads feeds on this machine too, for a studio and its apps all running here.
  onThisMachine?: boolean
  log: Log
  tools?: Partial<AiTools>
}

// The AI's routes on this machine for a studio hosted elsewhere (the AI module's `serveLocal`): on 127.0.0.1 only, the
// token on every request, only the sites given. Its ping says its version, the AI it asks and its routes.
export function serveAi({ port, token, origins, studio, apps = [], onThisMachine, log, tools }: ServeOptions): Promise<LocalServer> {
  const say = timed(log)
  const load = async (address: string) =>
    apps.includes(address)
      ? loadAppInNode(address)
      : { problem: `This AI loads only the apps it was started with (--app), and ${address} isn't one.` }
  const routes = studio
    ? buildRoutes(createBuilder({ studio, load, studioFor: buildStudio, headers: () => serverHeaders(), tools, onThisMachine, log: say }))
    : undefined
  let reached = false
  const ping = () => {
    if (!reached) say('A studio reached this: it answers its requests from now on')
    reached = true
    return { version: pkg.version, ai: currentAi().id, routes: routeNames({ routes }) }
  }
  return serveLocal({ app: createAiApp({ routes, log: say, tools }), port, token, origins, ping })
}
