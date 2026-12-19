import { existsSync } from 'node:fs'
import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { siteFolder } from '@munsonlabs/sitefolder'
import { basicAuth } from '../auth/basicAuth'
import type { Setting } from '../auth/setting'
import { createHandler } from '../handler'
import type { Auth, Origins, ServerModule, Settings, Storage } from '../types/index'
import { leanWhenPublished } from './published'
import { sendResponse, toRequest } from './requests'

export interface ServeStudioOptions {
  storage: Storage
  // The built studio's folder (`dist/`); without it, the API alone, the studio's page served from wherever it's hosted.
  pages?: string
  port?: number
  host?: string
  password?: Setting
  auth?: Auth
  origins?: Origins
  modules?: readonly ServerModule[]
  env?: Settings
  bodyLimit?: number
}

export interface ServedStudio {
  server: Server
  url: string
  close: () => Promise<void>
}

const noPage = () => new Response('This server answers /api/ and /published/; the studio is served from its own address.', { status: 404 })

function lockOf(password: Setting | undefined, auth: Auth | undefined): Auth {
  if (password && auth) throw new Error('[curlytail] serveStudio takes password or auth, not both: a studio is locked with one.')
  if (!password && !auth)
    throw new Error('[curlytail] serveStudio needs a lock: password, as (env) => env.STUDIO_PASSWORD, or an auth such as cloudflareAccess(…).')
  return password ? basicAuth(password) : auth!
}

// The built studio's pages and its server on one port, any Node host or container: the handler a Worker runs, its page
// the folder's files. Everything but what's published is behind the lock.
export async function serveStudio({
  storage,
  pages,
  port = 8787,
  host,
  password,
  auth,
  origins,
  modules,
  env = process.env,
  bodyLimit,
}: ServeStudioOptions): Promise<ServedStudio> {
  const lock = lockOf(password, auth)
  if (pages && !existsSync(join(pages, 'index.html')))
    throw new Error(`[curlytail] serveStudio's pages, ${pages}, have no index.html: build the studio first.`)
  const handle = createHandler({ auth: lock, origins, modules, bodyLimit })
  // A bundler's hashed files never change.
  const page = pages && siteFolder(pages, { immutable: /^\/assets\// })
  // With no page, anything but the server's paths is a 404 to anyone, as there's nothing behind the lock to keep.
  const answer = async (request: Request) =>
    page ? handle(request, { storage, env, page }) : ((await handle.fetch(request, { storage, env })) ?? noPage())
  const server = createServer((req, res) => {
    toRequest(req)
      .then(async (request) => leanWhenPublished(request, await answer(request)))
      .then((response) => sendResponse(response, res))
      .catch((error: unknown) => {
        console.error('[curlytail-server]', error)
        res.statusCode = 500
        res.end('The server failed; its log says why.')
      })
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolve)
  })
  const { port: listening } = server.address() as AddressInfo
  const close = () => new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
  return { server, url: `http://localhost:${listening}`, close }
}
