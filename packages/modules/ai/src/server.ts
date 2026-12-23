import { forwardBuild } from './forward'
import { hostedRoutes } from './hosted/routes'
import type { AiRouter } from './types/index'

export { AI_ROUTES } from './routeList'

// Its server part, safe in a Worker: the AI's calls answered on the Claude API where the API holds a key
// (`hosted/`), and a build handed on to the Curlytail AI the request names, which runs it on a machine.
export default {
  name: 'ai',
  routes(router: AiRouter) {
    hostedRoutes(router)
    router.post('/build', forwardBuild)
    router.post('/build/status', forwardBuild)
  },
}
