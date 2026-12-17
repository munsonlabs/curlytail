import { MODULE_NAME } from './paths'
import { kitAt, libraryApps } from './server/libraryApps'
import { buildsRoutes } from './server/routes'
import { webReader } from './server/web'
import type { BuildsRouter, BuildsServerOptions, BuildsService, OwnStore } from './types/index'

export type { BuildsServerOptions, BuildsService, InstalledApp, LibraryApp, LibraryApps, Running, RunningWhat } from './types/index'

export function buildsServer({ suggested, fetch }: BuildsServerOptions = {}) {
  const read = webReader(fetch)
  function provides(own: OwnStore): { builds: BuildsService } {
    const appsFor = (context: { store: object }) => libraryApps(own(context), read)
    return {
      builds: {
        appsOf: (context, library) => appsFor(context).appsOf(library),
        libraryApp: (context, library, which) => appsFor(context).installed(library, which),
        running: (context, what) => appsFor(context).running(what),
        kitAt: (app, webview) => kitAt(read, app, webview),
      },
    }
  }
  return { name: MODULE_NAME, routes: (router: BuildsRouter) => buildsRoutes(router, { read, suggested }), provides }
}

export default buildsServer()
