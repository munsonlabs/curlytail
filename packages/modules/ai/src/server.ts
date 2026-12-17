import { forwardBuild } from './forward'
import type { AiRouter } from './types/index'

export { AI_ROUTES } from './routeList'

// Its server part, safe in a Worker: a model can't run there, so a build is only handed on, to the Curlytail AI the
// request names.
export default {
  name: 'ai',
  routes(router: AiRouter) {
    router.post('/build', forwardBuild)
    router.post('/build/status', forwardBuild)
  },
}
