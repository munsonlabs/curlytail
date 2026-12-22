import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import type { Plugin } from 'vite-plus'
import type { ServerModule } from '@curlytail/studio/server'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { curlytailAiPlugin } from '../ai/src/vite.ts'
import { serverPackagesFromSource } from '../../packages/vite.source.ts'

// The studio's page on this machine, unless told otherwise.
const DEV_STUDIO = 'http://localhost:5197'

const studioOrigins = () => (process.env.STUDIO_ORIGINS || DEV_STUDIO).split(',').map((origin) => origin.trim())

// Loaded by the dev server, which reads every package from source, each module as its server half: the config's own
// imports are Node's, which reads only what's built. Its modules are the Worker's, the studio's list, but on this machine:
// builds and extensions read addresses here, and builds offers `CURLYTAIL_APP`, an app's dev install, as a new library's.
// `npm run dev:oidc` signs in with a provider, as the deployed API does; `npm run dev`, nobody, on this machine.
function apiServer(folder: string): Plugin {
  return {
    name: 'api:server',
    apply: 'serve',
    async configureServer(server) {
      const { curlytailServer } = (await server.ssrLoadModule('@curlytail/studio/server/node')) as typeof import('@curlytail/studio/server/node')
      const { oidcFromEnv } = (await server.ssrLoadModule('@curlytail/studio/server')) as typeof import('@curlytail/studio/server')
      const listed = (await server.ssrLoadModule('studio-app/modules')) as { modules: ServerModule[] }
      const { buildsServer } = (await server.ssrLoadModule(
        '@curlytail/studio/modules/builds/server',
      )) as typeof import('@curlytail/studio/modules/builds/server')
      const { extensionsServer } = (await server.ssrLoadModule(
        '@curlytail/studio/modules/extensions/server',
      )) as typeof import('@curlytail/studio/modules/extensions/server')
      const onThisMachine: Record<string, ServerModule> = {
        builds: buildsServer({ suggested: process.env.CURLYTAIL_APP, onThisMachine: true }),
        extensions: extensionsServer({ onThisMachine: true }),
      }
      const modules = listed.modules.map((module) => onThisMachine[module.name] ?? module)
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
  resolve: { alias: serverPackagesFromSource },
  test: { alias: serverPackagesFromSource },
})
