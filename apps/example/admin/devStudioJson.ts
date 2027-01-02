import type { Plugin } from 'vite-plus'

// The studio's API on this machine (apps/api's npm run dev), and the example's sign-in (apps/example/sign-in).
const DEV_API = 'http://localhost:5198'
const DEV_SIGN_IN = 'http://localhost:5340'
const CLIENT_ID = 'example-admin'

type Environment = Record<string, string | undefined>

/**
 * The admin's `/studio.json`: its API, `STUDIO_API` else the one on 5198, and the provider it signs in with,
 * `STUDIO_OIDC_ISSUER` (as `npm run dev:example` and `npm run dev:oidc` set it) else the example's sign-in on 5340.
 */
export function devStudioJson(env: Environment = process.env) {
  const api = env.STUDIO_API || DEV_API
  const issuer = env.STUDIO_OIDC_ISSUER || DEV_SIGN_IN
  return { api, oidc: { issuer, clientId: CLIENT_ID, audience: env.STUDIO_OIDC_AUDIENCE || `${api}/api` } }
}

/** `/studio.json` as the dev server answers it, read fresh each time: a deployed admin serves its own. */
export const devStudioJsonPlugin = (): Plugin => ({
  name: 'admin:dev-studio-json',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/studio.json') return next()
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Cache-Control', 'no-cache')
      res.end(JSON.stringify(devStudioJson()))
    })
  },
})
