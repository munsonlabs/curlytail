import { defineModule } from '@curlytail/editor/host'
import { MODULE_NAME } from './paths'
import { BUILDS_ROUTES } from './routeList'
import { appService } from './studio/appService'

export { builtInApp } from './studio/builtInApp'
export type { BuildsAppService, LoadedApp } from './types/index'

export function buildsStudio({ followInstalls = false } = {}) {
  return defineModule({
    name: MODULE_NAME,
    parts: {
      'app-missing': () => import('./studio/AppMissing.vue'),
      'library-settings': () => import('./studio/LibraryApps.vue'),
      'library-pills': () => import('./studio/LibraryAppPills.vue'),
    },
    routes: BUILDS_ROUTES,
    provides: (host) => ({ app: appService(host, { followInstalls }) }),
  })
}

export default buildsStudio()
