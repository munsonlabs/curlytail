import { createHandler } from '../handler.js'
import { fileStorage } from './fileStorage.js'
import { toNodeMiddleware } from './middleware.js'

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

/** No login on your own machine, and no API for any other host: a dev server reachable on a network stays locked. */
export const localOnly = (request) => THIS_MACHINE.includes(new URL(request.url).hostname)

/** Vite's plugin running the server in its dev server, beside the studio's page, keeping what's published in `folder`. */
export function curlytailServer({ folder, auth = localOnly, origins }) {
  return {
    name: 'curlytail:server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(toNodeMiddleware(createHandler({ auth, origins }), fileStorage(folder)))
    },
  }
}
