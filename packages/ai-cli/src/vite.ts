import type { IncomingMessage, ServerResponse } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite-plus'

// Node runs a Vite config's imports as they are, so this imports only Node's and types.

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

const LOOPBACK = ['127.0.0.1', '::1', '::ffff:127.0.0.1']

const onThisMachine = (address: string) => URL.canParse(address) && THIS_MACHINE.includes(new URL(address).hostname)

// A Host header is whatever the sender writes, so the request must come from this machine too; and name it, as a page
// elsewhere can reach this machine by a name of its own.
const fromThisMachine = (req: IncomingMessage) => LOOPBACK.includes(req.socket.remoteAddress ?? '') && onThisMachine(`http://${req.headers.host}`)

// Where a build keeps an app's studio entry, a folder of its own each process (`loadAppInNode`), never watched: one written
// as a build loads it would reload the page.
const APPS = join(tmpdir(), 'curlytail-apps-*')

type Middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => void

const STUDIO_CLIENT = fileURLToPath(new URL('./studioClient.ts', import.meta.url))

// The Curlytail AI in the API's dev server, for the studio calling it: the AI's routes on the login of whoever runs
// it, and `/api/ai/build` building a library here, with its app where it's installed, if that's on this machine too.
// Only for this machine, as the server's own API is. Loaded at the first request: what it loads (a kit's blocks and
// their styles) can't be until the server is up.
export function curlytailAiPlugin(): Plugin {
  return {
    name: 'curlytail-ai',
    apply: 'serve',
    config: () => ({ server: { watch: { ignored: [`${APPS}/**`] } } }),
    configureServer(server) {
      const log = (line: string) => server.config.logger.info(line)
      async function load(): Promise<Middleware> {
        const ai = (await server.ssrLoadModule('@curlytail/ai/node')) as typeof import('@curlytail/ai/node')
        const { loadAppInNode } = (await server.ssrLoadModule('@curlytail/builds/node')) as typeof import('@curlytail/builds/node')
        const { buildStudio } = (await server.ssrLoadModule(STUDIO_CLIENT)) as typeof import('./studioClient.ts')
        const builder = ai.createBuilder({
          studio: () => server.resolvedUrls?.local[0],
          load: async (address) =>
            onThisMachine(address)
              ? loadAppInNode(address)
              : { problem: `The AI in the dev server loads only apps on this machine, as their code runs here: ${address} isn't one.` },
          studioFor: buildStudio,
          onThisMachine: true,
          log,
        })
        return ai.createAiMiddleware({ routes: ai.buildRoutes(builder, { start: '/api/ai/build', status: '/api/ai/build/status' }), log })
      }
      let answering: Promise<Middleware> | undefined
      server.middlewares.use((req, res, next) => {
        if (!fromThisMachine(req)) return next()
        ;(answering ??= load()).then(
          (answer) => answer(req, res, next),
          (error) => {
            answering = undefined
            next(error)
          },
        )
      })
    },
  }
}
