import { fileURLToPath } from 'node:url'
import { loadEnv, mergeConfig } from 'vite-plus'
import type { ConfigEnv, Plugin } from 'vite-plus'
import type { ServerModule } from '@curlytail/server'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../packages/vite.app.ts'
import { packagesFromSource } from '../../packages/vite.source.ts'

// The stories feed's install, as its `npm run dev` serves it.
const FEED_IN_DEV = 'http://localhost:5320/curlytail'

// Loaded by the dev server, which reads every package from source: the config's own imports are Node's, which reads only
// what's built.
// Its modules are the deployed Function's, so the two never differ, but for the address builds offers a new library:
// `CURLYTAIL_APP`, an app's dev install.
function studioServer(folder: string): Plugin {
  return {
    name: 'studio:server',
    apply: 'serve',
    async configureServer(server) {
      const { curlytailServer } = (await server.ssrLoadModule('@curlytail/server/node')) as typeof import('@curlytail/server/node')
      const { serverModules } = (await server.ssrLoadModule(fileURLToPath(new URL('./functions/[[path]].ts', import.meta.url)))) as {
        serverModules: ServerModule[]
      }
      const { buildsServer } = (await server.ssrLoadModule('@curlytail/builds/server')) as typeof import('@curlytail/builds/server')
      const modules = serverModules.map((module) => (module.name === 'builds' ? buildsServer({ suggested: process.env.CURLYTAIL_APP }) : module))
      curlytailServer({ folder, modules }).configureServer(server)
    },
  }
}

function appAddressInDev({ command, mode }: ConfigEnv) {
  if (command !== 'serve' || mode !== 'development') return {}
  const { VITE_APP_ADDRESS = FEED_IN_DEV } = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')
  return { 'import.meta.env.VITE_APP_ADDRESS': JSON.stringify(VITE_APP_ADDRESS) }
}

export default (env: ConfigEnv) =>
  mergeConfig(base, {
    ...appFolder(import.meta.url),
    plugins: [studioServer(process.env.STUDIO_DATA || fileURLToPath(new URL('./server/data', import.meta.url)))],
    define: appAddressInDev(env),
    resolve: { alias: packagesFromSource },
    test: { alias: packagesFromSource },
  })
