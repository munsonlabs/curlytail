import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import type { Plugin } from 'vite-plus'
import type { ServerModule } from '@curlytail/server'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../packages/vite.app.ts'
import { packagesFromSource } from '../../packages/vite.source.ts'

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

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

// The AI's routes (`/api/generate`, `/api/widgets`…) answered by Claude Code on the login of whoever runs the dev server,
// or Codex with `CURLYTAIL_AI=codex`; only for this machine, as the server's own API is.
function studioAi(): Plugin {
  return {
    name: 'studio:ai',
    apply: 'serve',
    async configureServer(server) {
      const { createAiMiddleware } = (await server.ssrLoadModule('@curlytail/ai/node')) as typeof import('@curlytail/ai/node')
      const ai = createAiMiddleware({ log: (line) => server.config.logger.info(line) })
      server.middlewares.use((req, res, next) =>
        THIS_MACHINE.includes(new URL(`http://${req.headers.host}`).hostname) ? ai(req, res, next) : next(),
      )
    },
  }
}

export default mergeConfig(base, {
  ...appFolder(import.meta.url),
  plugins: [studioAi(), studioServer(process.env.STUDIO_DATA || fileURLToPath(new URL('./server/data', import.meta.url)))],
  resolve: { alias: packagesFromSource },
  test: { alias: packagesFromSource },
})
