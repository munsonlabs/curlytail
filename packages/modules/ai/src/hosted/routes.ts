import { ServerError, bodyOf } from '@curlytail/sdk/server'
import { type CallName, HOSTED_CALLS } from '../calls'
import { ANSWERS } from '../node/answers'
import type { AiTools } from '../node/tools'
import { siteReader } from '../site/site'
import { assertPublicName } from '../site/public/named'
import { publicFetching } from '../site/public/fetch'
import type { AiRouteContext, AiRouter } from '../types/index'
import { answered } from './answering'
import { claudeApiAsker } from './askClaudeApi'

// The AI's calls answered by the API itself, on the Claude API, when it holds a key: each at `/api/ai/<call>`, as the
// Curlytail AI answers it at `/api/<call>`. Without a key they're not here, and the studio asks another AI.

const NO_KEY = 'This studio’s API answers no AI itself: connect a Curlytail AI in Settings → AI.'

// A site read with a Worker's fetch, by its name alone, with no browser.
const site = siteReader(publicFetching(assertPublicName))

// The key, a secret only the API holds: read from its settings for each request, never sent or said.
const keyIn = ({ env }: Pick<AiRouteContext, 'env'>): string | undefined => env?.ANTHROPIC_API_KEY || undefined

function answerOn(name: CallName) {
  return async (request: Request, context: AiRouteContext) => {
    const apiKey = keyIn(context)
    if (!apiKey) throw new ServerError(NO_KEY, 404)
    const body = await bodyOf(request)
    const tools: AiTools = { ask: claudeApiAsker({ apiKey }), site }
    return answered(request, (progress, signal) => ANSWERS[name](body as never, signal, progress, tools))
  }
}

export function hostedRoutes(router: AiRouter) {
  router.get('/hosted', async (_request, context) => Response.json({ hosted: Boolean(keyIn(context)) }))
  // Each under the module's own `/api/ai`, which the router adds.
  for (const name of Object.keys(HOSTED_CALLS) as CallName[]) router.post(HOSTED_CALLS[name].slice('/api/ai'.length), answerOn(name))
}
