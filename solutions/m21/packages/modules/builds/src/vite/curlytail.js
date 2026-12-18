import { join, resolve } from 'node:path'
import { build } from 'vite'
import { devInstall } from './devInstall.js'
import { optionsProblem } from './options.js'
import { serveFolder } from './serveFolder.js'
import { studioEntryConfig } from './studioEntry.js'
import { writeAppJson } from './writeAppJson.js'

// Vite's own aliases mean something only in a browser, to a dev server: the studio entry's build has neither.
const isVitesOwn = ({ find }) => String(find).includes('@vite/')

/**
 * Vite's plugin installing an app beside its pages, at `at` (`/curlytail/`): its studio entry (`entry`, a path from
 * the app's folder), built without Vue and Curlytail, and `app.json`. `vite dev` serves it, rebuilt on every change;
 * `vite build` writes it into the site. Options it can't use throw a sentence, as the config loads.
 */
export function curlytail(options) {
  const problem = optionsProblem(options)
  if (problem) throw new Error(`[curlytail] curlytail(): ${problem}.`)
  const at = options.at ?? '/curlytail/'
  const app = { id: options.id, name: options.name ?? options.id }
  let config
  const parts = () => ({ root: config.root, entry: resolve(config.root, options.entry), alias: config.resolve.alias.filter((each) => !isVitesOwn(each)) })

  return {
    name: 'curlytail',
    configResolved(resolved) {
      config = resolved
    },
    configureServer(server) {
      const folder = join(config.root, 'node_modules', '.curlytail', app.id)
      const say = (line) => config.logger.info(`  curlytail: ${line} at ${at}`, { timestamp: true })
      const warn = (line) => config.logger.error(`  curlytail: ${line}`, { timestamp: true })
      server.middlewares.use(serveFolder(at, folder))
      // Not awaited: the app's own pages are served while its install builds.
      const running = devInstall({ ...parts(), folder, app, say, warn })
      running.catch((error) => warn(error.message))
      // A server in middleware mode has no HTTP server to close: closing it must stop the watcher too, or Node never exits.
      const closeServer = server.close.bind(server)
      server.close = async () => {
        await running.then((install) => install.close(), () => undefined)
        await closeServer()
      }
    },
    closeBundle: {
      sequential: true,
      async handler() {
        // Only once a site's built: a dev server closing calls this too.
        if (config.command !== 'build') return
        const folder = join(resolve(config.root, config.build.outDir), at)
        await build(studioEntryConfig({ ...parts(), outDir: join(folder, 'studio'), mode: 'production' }))
        console.log(`${app.name} ${writeAppJson(folder, app).version} installed at ${at}`)
      },
    },
  }
}
