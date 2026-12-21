import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { answerError, notTheServers } from '../answers'
import { createHandler } from '../handler'
import type { ListSetting } from '../auth/listSetting'
import type { Auth, Env, ServerModule, Storage } from '../types/index'
import { toNodeMiddleware } from './middleware'
import { sendResponse } from './requests'

export interface ServeApiOptions {
  storage: Storage
  port?: number
  host?: string
  auth: Auth
  origins?: ListSetting
  modules?: readonly ServerModule[]
  env?: Env
  bodyLimit?: number
}

export interface ServedApi {
  server: Server
  url: string
  close: () => Promise<void>
}

// The API and what's published on one port, any Node host or container: the handler a Worker runs. Everything but
// what's published is behind the sign-in.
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
  // No default auth: behind a proxy here every request comes from this machine, so localOnly would let in anyone.
  if (!auth) throw new Error('[curlytail] serveApi needs an auth, such as oidcFromEnv().')
  const middleware = toNodeMiddleware(createHandler({ auth, origins, modules, bodyLimit }), storage, env)
  const server = createServer((req, res) => {
    middleware(req, res, (error) => {
      const answer = error === undefined ? notTheServers() : answerError(error)
      sendResponse(answer, res).catch((failure: unknown) => {
        console.error('[curlytail-server]', failure)
        res.destroy()
      })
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
