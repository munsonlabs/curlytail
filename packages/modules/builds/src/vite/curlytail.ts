import { join, resolve } from 'node:path'
import { build } from 'vite'
import type { Alias, Plugin, ResolvedConfig } from 'vite'
import type { CurlytailOptions } from '../types/index'
import { devInstall } from './devInstall'
import { optionsProblem } from './options'
import { serveFolder } from './serveFolder'
import { readShared } from './sharedModules'
import { studioEntryConfig } from './studioEntry'
import { writeAppJson } from './writeAppJson'

// Not Vite's own, nor one to an address: the parts are built and read in Node, where neither means anything.
const resolvesInNode = (alias: Alias) => !String(alias.find).includes('@vite/') && !/^[a-z]+:\/\//i.test(alias.replacement)

export function curlytail(options: CurlytailOptions): Plugin {
  const problem = optionsProblem(options)
  if (problem) throw new Error(`[curlytail] curlytail(): ${problem}.`)
  const at = options.at ?? '/curlytail/'
  const app = { id: options.id, name: options.name ?? options.id, preview: options.preview }
  let config: ResolvedConfig
  const entry = () => resolve(config.root, options.entry)
  const alias = () => config.resolve.alias.filter(resolvesInNode)

  async function installInto(folder: string) {
    const shared = await readShared({ root: config.root, resolve: { alias: alias() } })
    await build(studioEntryConfig({ root: config.root, entry: entry(), alias: alias(), outDir: join(folder, 'studio'), mode: 'production' }, shared))
    return writeAppJson(folder, app)
  }

  return {
    name: 'curlytail',
    configResolved(resolved) {
      config = resolved
    },
    configureServer(server) {
      // A test runner's server draws no pages: there's nothing to install.
      if (config.mode === 'test') return
      const folder = join(config.root, 'node_modules', '.curlytail', options.id)
      const say = (line: string) => config.logger.info(`  curlytail: ${line} at ${at}`, { timestamp: true })
      const warn = (line: string) => config.logger.error(`  curlytail: ${line}`, { timestamp: true })
      server.middlewares.use(serveFolder(at, folder))
      // Not awaited: the app's own pages are served while its install builds.
      const running = devInstall({ root: config.root, entry: entry(), alias: alias(), folder, app, say, warn })
      running.catch((error: Error) => warn(error.message))
      // A server in middleware mode has no HTTP server to close: closing it must stop the watcher, or Node never exits.
      const closeServer = server.close.bind(server)
      server.close = async () => {
        await running.then(
          (install) => install.close(),
          () => undefined,
        )
        await closeServer()
      }
    },
    closeBundle: {
      sequential: true,
      async handler() {
        // Only once a site's built: a dev server closing calls this too.
        if (config.command !== 'build' || config.mode === 'test') return
        const { version } = await installInto(join(resolve(config.root, config.build.outDir), at))
        this.info(`${app.name} ${version} installed at ${at}`)
      },
    },
  }
}
