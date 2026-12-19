import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import type { Plugin } from 'vite-plus'
import type { ServerModule } from '@curlytail/server'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { curlytailAiPlugin } from '../ai/src/vite.ts'
import { packagesFromSource } from '../../packages/vite.source.ts'

// The studio's page on this machine, unless told otherwise.
const DEV_STUDIO = 'http://localhost:5197'

const studioOrigins = () => (process.env.STUDIO_ORIGINS || DEV_STUDIO).split(',').map((origin) => origin.trim())

// Loaded by the dev server, which reads every package from source: the config's own imports are Node's, which reads only
// what's built. Its modules are the Worker's, but for the address builds offers a new library: `CURLYTAIL_APP`, an app's
// dev install. `npm run dev:oidc` signs in with a provider, as the deployed API does; `npm run dev`, nobody, on this
// machine.
function apiServer(folder: string): Plugin {
  return {
    name: 'api:server',
    apply: 'serve',
    async configureServer(server) {
      const { curlytailServer } = (await server.ssrLoadModule('@curlytail/server/node')) as typeof import('@curlytail/server/node')
      const { oidcFromEnv } = (await server.ssrLoadModule('@curlytail/server')) as typeof import('@curlytail/server')
      const { serverModules } = (await server.ssrLoadModule(fileURLToPath(new URL('./src/modules.ts', import.meta.url)))) as {
        serverModules: ServerModule[]
      }
      const { buildsServer } = (await server.ssrLoadModule('@curlytail/builds/server')) as typeof import('@curlytail/builds/server')
      const modules = serverModules.map((module) => (module.name === 'builds' ? buildsServer({ suggested: process.env.CURLYTAIL_APP }) : module))
      const auth = process.env.OIDC_ISSUER ? oidcFromEnv() : undefined
      curlytailServer({ folder, modules, auth, origins: studioOrigins() }).configureServer(server)
    },
  }
}

export default mergeConfig(vueConfig(import.meta.url), {
  // No page of its own: an address that isn't the API's is a 404.
  appType: 'custom',
  // Vite's dev server answers a page on this machine with CORS itself, the AI's routes' too (`server.cors`).
  plugins: [curlytailAiPlugin(), apiServer(process.env.STUDIO_DATA || fileURLToPath(new URL('./server/data', import.meta.url)))],
  resolve: { alias: packagesFromSource },
  test: { alias: packagesFromSource },
})
