import { getRequestListener } from '@hono/node-server'
import type { Plugin } from 'vite-plus'

// A stand-in OIDC provider (`@curlytail/sdk/oidc/standin`) at this dev server's own address, answering every request:
// the studio, its API and the admin all sign in through it, as they would through a real provider deployed.
export const standInProvider = (): Plugin => ({
  name: 'sign-in:stand-in-provider',
  apply: 'serve',
  async configureServer(server) {
    // Through the dev server, from source: Node reads a config's own imports from each package's build.
    const { standInIssuer } = (await server.ssrLoadModule('@curlytail/sdk/oidc/standin')) as typeof import('@curlytail/sdk/oidc/standin')
    const provider = await standInIssuer({ issuer: `http://localhost:${server.config.server.port}` })
    const answer = getRequestListener((request) => provider.fetch(request))
    server.middlewares.use((req, res, next) => void answer(req, res).catch(next))
  },
})
