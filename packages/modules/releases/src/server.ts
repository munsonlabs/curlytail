import { MODULE_NAME } from './paths'
import { deploying } from './server/deploying'
import { releasesService } from './server/publishing'
import { releasesRoutes } from './server/routes'
import type { AskedIn, ModuleServices } from '@curlytail/sdk/server'
import type { ReleasesRouter, ReleasesStore } from './types/index'

export type { Channels, DescribedRelease, Deployment, OnChannel, Release, ReleaseChanges, ReleaseLook, WidgetVersion } from './types/index'

// A library's summary, for its card on home, says where its channels point. Its `releases` service publishes a
// library's drafts on the server, for an agent on the API.
export default {
  name: MODULE_NAME,
  routes: (router: ReleasesRouter, modules: ModuleServices) => releasesRoutes(router, modules),
  provides: (own: (context: AskedIn) => ReleasesStore, modules: ModuleServices) => releasesService(own, modules),
  summary: async (store: ReleasesStore, library: string) => ({ channels: await deploying(store).channels(library) }),
}
