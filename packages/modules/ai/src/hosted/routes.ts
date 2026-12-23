import { ServerError, bodyOf } from '@curlytail/sdk/server'
import { type CallName, HOSTED_CALLS } from '../calls'
import { ANSWERS } from '../node/answers'
import type { AiTools } from '../node/tools'
import { siteReader } from '../site/site'
import { assertPublicName } from '../site/public/named'
import { publicFetching } from '../site/public/fetch'
import type { AiRouteContext, AiRouter } from '../types/index'
import { type Run, answered } from './answering'
import { type Spent, claudeApiAsker } from './askClaudeApi'
import { dayOf, finishAnswer, startAnswer, today, usageFor } from './usage'

// The AI's calls answered by the API itself, on the Claude API, when it holds a key: each at `/api/ai/<call>`, as the
// Curlytail AI answers it at `/api/<call>`, held to the person's limit a day and counted against them. Without a key
// they're not here, and the studio asks another AI.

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
    const held = await startAnswer(context)
    if (held instanceof Response) return held
    const spent: Spent[] = []
    const tools: AiTools = { ask: claudeApiAsker({ apiKey, onSpent: (each) => spent.push(each) }), site }
    const answerAndCount: Run = async (progress, signal) => {
      try {
        return await ANSWERS[name](body as never, signal, progress, tools)
      } finally {
        // What was spent is counted, but never at the cost of the answer it bought.
        await finishAnswer(context, held, spent).catch((error: Error) =>
          console.error(`[curlytail-ai] Couldn't count what was spent: ${error.message}`),
        )
      }
    }
    return answered(request, (progress, signal) => {
      const answering = answerAndCount(progress, signal)
      // A Worker stops what a request runs once the studio has gone, as on Stop, and with it the count and the hold's
      // letting go: it keeps running until they're done. A failure is the studio's to hear, never the Worker's to log.
      context.waitUntil?.(answering.catch(() => {}))
      return answering
    })
  }
}

export function hostedRoutes(router: AiRouter) {
  // Whether the API answers the AI, and where the person asking stands today.
  router.get('/hosted', async (_request, context) =>
    Response.json(keyIn(context) ? { hosted: true, today: await today(context) } : { hosted: false }),
  )
  // A day's use, today's unless `?day=` names one: everyone's for an admin, else the asker's own.
  router.get('/usage', async (request, context) => {
    const day = new URL(request.url).searchParams.get('day') ?? dayOf(new Date())
    return Response.json({ day, usage: await usageFor(context, day) })
  })
  // Each under the module's own `/api/ai`, which the router adds.
  for (const name of Object.keys(HOSTED_CALLS) as CallName[]) router.post(HOSTED_CALLS[name].slice('/api/ai'.length), answerOn(name))
}
