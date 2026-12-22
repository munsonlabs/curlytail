import { getRequestListener } from '@hono/node-server'
import type { Plugin } from 'vite-plus'

// The studio's API on this machine (apps/api's npm run dev).
const DEV_API = 'http://localhost:5198'
const CLIENT_ID = 'example-newsroom'

type Environment = Record<string, string | undefined>

/**
 * The newsroom's `/studio.json`: its API, `STUDIO_API` else the one on 5198, and the provider it signs in with,
 * `STUDIO_OIDC_ISSUER` (as `npm run dev:oidc` sets it) else the stand-in this dev server answers at `/oidc`.
 */
export function devStudioJson(standIn: string, env: Environment = process.env) {
  const api = env.STUDIO_API || DEV_API
  const issuer = env.STUDIO_OIDC_ISSUER || standIn
  return { api, oidc: { issuer, clientId: CLIENT_ID, audience: env.STUDIO_OIDC_AUDIENCE || `${api}/api` } }
}

/** A stand-in OIDC provider at `/oidc` (`@curlytail/sdk/oidc/standin`), its sign-in page taking any email, and `/studio.json` naming it. */
export const devSignInPlugin = (): Plugin => ({
  name: 'newsroom:dev-sign-in',
  apply: 'serve',
  async configureServer(server) {
    const origin = `http://localhost:${server.config.server.port}`
    // Through the dev server, from source: Node reads a config's own imports from each package's build.
    const { standInIssuer } = (await server.ssrLoadModule('@curlytail/sdk/oidc/standin')) as typeof import('@curlytail/sdk/oidc/standin')
    const provider = await standInIssuer({ issuer: `${origin}/oidc` })
    const answerSignIn = getRequestListener((request) => provider.fetch(request))
    server.middlewares.use((req, res, next) => {
      const path = new URL(req.url ?? '/', origin).pathname
      if (path.startsWith('/oidc/')) return void answerSignIn(req, res).catch(next)
      if (path !== '/studio.json') return next()
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Cache-Control', 'no-cache')
      res.end(JSON.stringify(devStudioJson(provider.issuer)))
    })
  },
})
