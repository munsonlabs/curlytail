import type { IncomingMessage, ServerResponse } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite-plus'

// Node runs a Vite config's imports as they are, so this file imports only Node's and types: the rest is loaded through
// the dev server, from source.

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

// Where a build keeps an app's studio entry, never watched: one written as a build loads it would reload the page.
const APPS = join(tmpdir(), 'curlytail', 'apps')

type Middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => void

const STUDIO_CLIENT = fileURLToPath(new URL('./studioClient.ts', import.meta.url))

// The Curlytail AI in the studio's dev server, for the studio it serves: the AI's routes on the login of whoever runs
// it, and `/api/ai/build` building a library here, with its app where it's installed; only for this machine, as the
// server's own API is. Loaded at the first request: what it loads (a kit's blocks and their styles) can't be until the
// server is up.
export function curlytailAiPlugin(): Plugin {
  return {
    name: 'curlytail-ai',
    apply: 'serve',
    config: () => ({ server: { watch: { ignored: [`${APPS}/**`] } } }),
    configureServer(server) {
      const log = (line: string) => server.config.logger.info(line)
      async function load(): Promise<Middleware> {
        const ai = (await server.ssrLoadModule('@curlytail/ai/node')) as typeof import('@curlytail/ai/node')
        const { kitFromApp } = (await server.ssrLoadModule('@curlytail/builds/node')) as typeof import('@curlytail/builds/node')
        const { buildStudio } = (await server.ssrLoadModule(STUDIO_CLIENT)) as typeof import('./studioClient.ts')
        const builder = ai.createBuilder({
          studio: () => server.resolvedUrls?.local[0],
          load: (address) => kitFromApp(address, { cache: APPS }),
          studioFor: buildStudio,
          log,
        })
        return ai.createAiMiddleware({ routes: ai.buildRoutes(builder, { start: '/api/ai/build', status: '/api/ai/build/status' }), log })
      }
      let answering: Promise<Middleware> | undefined
      server.middlewares.use((req, res, next) => {
        if (!THIS_MACHINE.includes(new URL(`http://${req.headers.host}`).hostname)) return next()
        ;(answering ??= load()).then((answer) => answer(req, res, next), next)
      })
    },
  }
}
