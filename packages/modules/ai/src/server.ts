import { forwardBuild } from './forward'
import { hostedRoutes } from './hosted/routes'
import { AGENT_INSTRUCTIONS } from './node/agent/instructions'
import type { ModuleServices } from '@curlytail/sdk/server'
import type { AiRouter, AiToolContext } from './types/index'

export { AI_ROUTES } from './routeList'

// Its server part, safe in a Worker: the AI's calls answered on the Claude API where the API holds a key
// (`hosted/`), a build handed on to the Curlytail AI the request names, which runs it on a machine, and the kit's and
// the studio's tools for an agent connected to the API's `/mcp` (`mcp/`).
export default {
  name: 'ai',
  routes(router: AiRouter) {
    hostedRoutes(router)
    router.post('/build', forwardBuild)
    router.post('/build/status', forwardBuild)
  },
  mcp: {
    instructions: `${AGENT_INSTRUCTIONS} Connect to /mcp/<library> for a library's kit: list_libraries names them.`,
    // Loaded as an agent first connects: the kit's checks bring Vue, which a server part leaves out as it starts.
    tools: async (context: AiToolContext, modules: ModuleServices) => (await import('./mcp/apiTools')).apiTools(context, modules),
  },
}
