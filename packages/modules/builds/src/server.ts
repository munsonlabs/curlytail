import { MODULE_NAME } from './paths'
import { kitAt, libraryApps, sharingIn } from './server/libraryApps'
import { buildsRoutes } from './server/routes'
import { webReader } from './server/web'
import type { KitManifest } from '@curlytail/core'
import type { AskedIn, BuildsServerContract, ModuleServices } from '@curlytail/sdk/server'
import type { BuildsRouter, BuildsServerOptions, BuildsService, InstalledApp, OwnStore } from './types/index'

export type { BuildsServerOptions, BuildsService, InstalledApp, LibraryApp, LibraryApps, Running, RunningWhat } from './types/index'

export function buildsServer({ suggested, fetch, onThisMachine = false }: BuildsServerOptions = {}) {
  const read = webReader(fetch, onThisMachine)
  function provides(own: OwnStore, modules: ModuleServices): { builds: BuildsService } {
    const appsFor = (context: AskedIn) => libraryApps(own(context), read, sharingIn(modules))
    return {
      builds: {
        appsOf: (context, library) => appsFor(context).appsOf(library),
        libraryApp: (context, library, which) => appsFor(context).installed(library, which),
        running: (context, what) => appsFor(context).running(what),
        kitAt: (app: InstalledApp, webview?: string) => kitAt(read, app, webview),
      } satisfies BuildsServerContract<KitManifest>,
    }
  }
  const routes = (router: BuildsRouter, modules: ModuleServices) => buildsRoutes(router, { read, sharing: sharingIn(modules), suggested })
  return { name: MODULE_NAME, routes, provides }
}

export default buildsServer()
