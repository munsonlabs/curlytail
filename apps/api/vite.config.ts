import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import type { Plugin } from 'vite-plus'
import type { ServerModule } from '@curlytail/studio/server'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { curlytailAiPlugin } from '../../packages/ai-cli/src/vite.ts'

// The studio's page on this machine, unless told otherwise.
const DEV_STUDIO = 'http://localhost:5197'

const studioOrigins = () => (process.env.STUDIO_ORIGINS || DEV_STUDIO).split(',').map((origin) => origin.trim())

// Loaded by the dev server, which reads every package from source: the config's own imports are Node's, which reads only
// what's built.
function apiServer(folder: string): Plugin {
  return {
    name: 'api:server',
    // Not under the tests (mode `test`), whose Vite inlines every package, the Claude API's SDK's own CommonJS ones too.
    apply: (_config, { command, mode }) => command === 'serve' && mode !== 'test',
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
})
