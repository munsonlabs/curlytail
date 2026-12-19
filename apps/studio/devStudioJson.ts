import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite-plus'

// The API on this machine (apps/api's npm run dev).
const DEV_API = 'http://localhost:5198'

type Environment = Record<string, string | undefined>

/**
 * The studio's config on this machine, from the dev server's environment, never the committed live one: `STUDIO_API`,
 * else the API on 5198; and with `STUDIO_OIDC_ISSUER` and `STUDIO_OIDC_CLIENT_ID` (and `STUDIO_OIDC_AUDIENCE`), the
 * provider it signs in with, as `npm run dev:oidc` sets them.
 */
export function devStudioJson(env: Environment = process.env) {
  const { STUDIO_API, STUDIO_OIDC_ISSUER: issuer, STUDIO_OIDC_CLIENT_ID: clientId, STUDIO_OIDC_AUDIENCE: audience } = env
  return { api: STUDIO_API || DEV_API, ...(issuer && clientId && { oidc: { issuer, clientId, ...(audience && { audience }) } }) }
}

export function serveDevStudioJson(env: Environment = process.env) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/studio.json') return next()
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-cache')
    res.end(JSON.stringify(devStudioJson(env)))
  }
}

// Before the dev server's own files, so the committed `studio.json`, the live studio's, is never what it serves.
export const devStudioJsonPlugin = (): Plugin => ({
  name: 'studio:dev-studio-json',
  apply: 'serve',
  configureServer: (server) => void server.middlewares.use(serveDevStudioJson()),
})
