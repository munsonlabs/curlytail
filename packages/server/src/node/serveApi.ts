import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { notTheServers } from '../answers'
import { createHandler } from '../handler'
import type { Auth, Origins, ServerModule, Settings, Storage } from '../types/index'
import { leanWhenPublished } from './published'
import { sendResponse, toRequest } from './requests'

export interface ServeApiOptions {
  storage: Storage
  port?: number
  host?: string
  auth: Auth
  origins?: Origins
  modules?: readonly ServerModule[]
  env?: Settings
  bodyLimit?: number
}

export interface ServedApi {
  server: Server
  url: string
  close: () => Promise<void>
}

// The API and what's published on one port, any Node host or container: the handler a Worker runs. Everything but
// what's published is behind the lock.
export async function serveApi({
  storage,
  port = 8787,
  host,
  auth,
  origins,
  modules,
  env = process.env,
  bodyLimit,
}: ServeApiOptions): Promise<ServedApi> {
  // Node can't tell a request from this machine from one a proxy in front of it forwarded, so localOnly is no lock here.
  if (!auth) throw new Error('[curlytail] serveApi needs a lock: an auth such as oidcFromEnv().')
  const handle = createHandler({ auth, origins, modules, bodyLimit })
  const answer = async (request: Request) => (await handle.fetch(request, { storage, env })) ?? notTheServers()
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
