import type { IncomingMessage, ServerResponse } from 'node:http'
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

async function asRequest(req: IncomingMessage, origin: string): Promise<Request> {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) for (const each of [value ?? []].flat()) headers.append(name, each)
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks)
  return new Request(`${origin}${req.url}`, { method: req.method, headers, body })
}

async function send(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status
  response.headers.forEach((value, name) => res.setHeader(name, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

/** A stand-in OIDC provider at `/oidc` (`@curlytail/sdk/oidc/standin`), its sign-in page taking any email, and `/studio.json` naming it. */
export const newsroomDevServer = (): Plugin => ({
  name: 'newsroom:dev-server',
  apply: 'serve',
  async configureServer(server) {
    const origin = `http://localhost:${server.config.server.port}`
    // Through the dev server, from source: Node reads a config's own imports from each package's build.
    const { standInIssuer } = (await server.ssrLoadModule('@curlytail/sdk/oidc/standin')) as typeof import('@curlytail/sdk/oidc/standin')
    const provider = await standInIssuer({ issuer: `${origin}/oidc` })
    server.middlewares.use((req, res, next) => {
      const path = new URL(req.url ?? '/', origin).pathname
      if (path.startsWith('/oidc/'))
        return void asRequest(req, origin)
          .then(provider.fetch)
          .then((answer) => send(res, answer), next)
      if (path !== '/studio.json') return next()
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Cache-Control', 'no-cache')
      res.end(JSON.stringify(devStudioJson(provider.issuer)))
    })
  },
})
