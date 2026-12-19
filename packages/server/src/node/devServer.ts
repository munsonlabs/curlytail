import { createHandler } from '../handler'
import type { ListSetting } from '../auth/listSetting'
import type { Auth, Env, ServerModule } from '../types/index'
import { fileStorage } from './fileStorage'
import { localOnly } from '../auth/localOnly'
import { type NodeMiddleware, toNodeMiddleware } from './middleware'

// The little of a Vite plugin the server needs, so the package needn't depend on Vite.
export interface DevServerPlugin {
  name: string
  apply: 'serve'
  configureServer(server: { middlewares: { use(middleware: NodeMiddleware): unknown } }): void
}

export function curlytailServer({
  folder,
  auth = localOnly,
  origins,
  modules,
  bodyLimit,
  env = process.env,
}: {
  folder: string
  auth?: Auth
  origins?: ListSetting
  modules?: readonly ServerModule[]
  bodyLimit?: number
  env?: Env
}): DevServerPlugin {
  return {
    name: 'curlytail:server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(toNodeMiddleware(createHandler({ auth, origins, modules, bodyLimit }), fileStorage(folder), env))
    },
  }
}
