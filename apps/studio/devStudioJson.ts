import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite-plus'

// The API on this machine (apps/api's npm run dev).
const DEV_API = 'http://localhost:5198'

type Environment = Record<string, string | undefined>

/**
 * The studio's config on this machine, from the dev server's environment: `STUDIO_API`, else the API on 5198; and with
 * `STUDIO_OIDC_ISSUER` and `STUDIO_OIDC_CLIENT_ID` (and `STUDIO_OIDC_AUDIENCE`), the provider it signs in with, as
 * `npm run dev:example` and `npm run dev:oidc` set them.
 */
export function devStudioJson(env: Environment = process.env) {
  const { STUDIO_API, STUDIO_OIDC_ISSUER: issuer, STUDIO_OIDC_CLIENT_ID: clientId, STUDIO_OIDC_AUDIENCE: audience } = env
  return { api: STUDIO_API || DEV_API, ...(issuer && clientId && { oidc: { issuer, clientId, ...(audience && { audience }) } }) }
}

/**
 * The Curlytail AI running beside the studio on this machine, `CURLYTAIL_AI_URL` with its `CURLYTAIL_AI_TOKEN`, as
 * `npm run dev:example` starts it: null unless both are set.
 */
export function devLocalAi({ CURLYTAIL_AI_URL: url, CURLYTAIL_AI_TOKEN: token }: Environment = process.env) {
  return url && token ? { url, token } : null
}

// `studio.json` holds no secret, as a deploy writes it into the build, so the AI's token has a file of its own.
const DEV_FILES: Record<string, (env: Environment) => unknown> = { '/studio.json': devStudioJson, '/local-ai.json': devLocalAi }

export function serveDevStudioJson(env: Environment = process.env) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const file = DEV_FILES[new URL(req.url ?? '/', 'http://localhost').pathname]
    if (!file) return next()
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-cache')
    res.end(JSON.stringify(file(env)))
  }
}

// Before the dev server's own files, so a `studio.json` left in the folder is never what it serves. Only the dev server
// answers them: a build never has the AI's token.
export const devStudioJsonPlugin = (): Plugin => ({
  name: 'studio:dev-studio-json',
  apply: 'serve',
  configureServer: (server) => void server.middlewares.use(serveDevStudioJson()),
})
