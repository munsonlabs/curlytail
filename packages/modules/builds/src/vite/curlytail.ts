import { join, resolve } from 'node:path'
import { defaultServerConditions } from 'vite'
import type { Plugin, ResolvedConfig } from 'vite'
import { isLocalStudio } from '../localStudio'
import type { CurlytailOptions } from '../types/index'
import { buildInstall } from './buildInstall'
import { buildLabel } from './buildLabel'
import { devInstall } from './devInstall'
import { optionsProblem } from './options'
import { serveFolder } from './serveFolder'
import { resolvesInNode } from './sharedFromThePage'

export function curlytail(options: CurlytailOptions): Plugin {
  const problem = optionsProblem(options)
  if (problem) throw new Error(`[curlytail] curlytail(): ${problem}.`)
  const base = options.base ?? '/curlytail/'
  const places = { base, webviewsBase: options.webviewsBase }
  // The studio its libraries are published from: `STUDIO` where a site's built for its host, else the one you work with.
  const studio = (process.env.STUDIO?.trim() || options.devStudio)?.replace(/\/+$/, '')
  const app = { id: options.id, name: options.name ?? options.id, preview: options.preview, webviewPreviews: options.webviewPreviews, studio }
  let config: ResolvedConfig
  const pathOf = (path: string) => resolve(config.root, path)
  const entry = () => pathOf(options.entry)
  const element = () => (options.element === true ? entry() : options.element ? pathOf(options.element) : undefined)
  const resolving = () => ({
    alias: config.resolve.alias.filter(resolvesInNode),
    conditions: config.resolve.conditions,
    serverConditions: config.ssr.resolve?.conditions ?? [...defaultServerConditions],
  })

  return {
    name: 'curlytail',
    // Where the app's kit is, for whatever loads it through the app's own config (the `curlytail` command).
    api: { studioEntry: entry },
    configResolved(resolved) {
      config = resolved
    },
    configureServer(server) {
      // A test runner's server draws no pages, and one that watches nothing only loads modules: neither needs an install.
      if (config.mode === 'test' || config.server.watch === null) return
      const folder = join(config.root, 'node_modules', '.curlytail', options.id)
      const say = (line: string) => config.logger.info(`  curlytail: ${line} at ${base}`, { timestamp: true })
      const warn = (line: string) => config.logger.error(`  curlytail: ${line}`, { timestamp: true })
      server.middlewares.use(serveFolder(base, folder))
      if (options.webviewsBase) server.middlewares.use(serveFolder(options.webviewsBase, join(folder, 'webviews')))
      // Not awaited: the app's own pages are served while its install builds.
      const running = devInstall({
        root: config.root,
        entry: entry(),
        element: element(),
        webviews: options.webviews,
        resolving: resolving(),
        folder,
        places,
        app,
        say,
        warn,
      })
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
        const label = buildLabel(config.root, options.label)
        const built = await buildInstall({
          root: config.root,
          entry: entry(),
          element: element(),
          webviews: options.webviews,
          resolving: resolving(),
          site: pathOf(config.build.outDir),
          places,
          app: { ...app, label },
        }).catch((error: Error) => this.error(error.message))
        if (isLocalStudio(studio))
          this.warn(
            `${base}app.json names ${studio}, a studio on this machine: readers can't reach it. Set STUDIO to the site's own, or name it as it's deployed (nameStudio).`,
          )
        this.info(`${app.name} ${built.version} installed at ${base}`)
      },
    },
  }
}
