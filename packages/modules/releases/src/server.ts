import { MODULE_NAME } from './paths'
import { deploying } from './server/deploying'
import { releasesRoutes } from './server/routes'
import type { ReleasesRouter, ReleasesStore, ServerModuleContext } from './types/index'

export type { Channels, DescribedRelease, Deployment, OnChannel, Release, ReleaseChanges, ReleaseLook, WidgetVersion } from './types/index'

// A library's summary, for its card on home, says where its channels point.
export function releasesServer() {
  return {
    name: MODULE_NAME,
    routes: (router: ReleasesRouter, context: ServerModuleContext) => releasesRoutes(router, context),
    summary: async (store: ReleasesStore, library: string) => ({ channels: await deploying(store).channels(library) }),
  }
}

export default releasesServer()
