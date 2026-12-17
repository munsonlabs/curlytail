import { MODULE_NAME } from './paths'
import { releasesRoutes } from './server/routes'
import type { ReleasesRouter, ServerModuleContext } from './types/index'

export type { DescribedRelease, Release, ReleaseChanges, ReleaseLook } from './types/index'

export function releasesServer() {
  return { name: MODULE_NAME, routes: (router: ReleasesRouter, context: ServerModuleContext) => releasesRoutes(router, context) }
}

export default releasesServer()
