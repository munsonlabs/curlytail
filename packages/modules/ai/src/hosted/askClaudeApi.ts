import Anthropic from '@anthropic-ai/sdk'
import { type Job, MODELS } from '../node/models'
import type { Ask } from '../node/models'
import { parseReply, schemaInWords } from '../own-login/reply'
import type { AskOptions, AskProgress, Content } from '../own-login/types'
import { claudeSchema } from './claudeSchema'

// The AI asked on the Claude API with the API's own key: the same request `claude -p` is sent, its answer held to the
// schema as structured output where the API can hold it, else asked for in words and read as JSON.

/** What one answer spent, for the API to count against whoever asked. */
export interface Spent {
  job: string
  model: string
  usage: Anthropic.Usage
}

export interface ClaudeApiOptions {
  apiKey: string
  /** Hears what each answer spent. */
  onSpent?: (spent: Spent) => void
  /** Where the API is asked: a test's stand-in. */
  fetch?: typeof fetch
  baseURL?: string
}

/** The most an answer is written to: a whole library of widgets, with thinking first. */
export const MAX_TOKENS = 64_000

type Effort = NonNullable<Anthropic.OutputConfig['effort']>

// The model and effort the job is asked of here, whatever the machine running it is told: the API asks only Claude.
function modelOf({ job }: AskOptions): { job: Job; model: string; effort: Effort } {
  if (!job || !(job in MODELS)) throw new Error(`[curlytail] The API's own AI is asked for a job MODELS names: not "${job}".`)
  const { model, effort } = MODELS[job as Job].claude
  return { job: job as Job, model, effort: effort as Effort }
}

// The request's blocks, and the schema in words after them when the API can't hold the answer to it. The kit stays in
// the instructions, before it, so the cache keeps it from one request to the next.
function messageContent(content: Content, inWords: string | undefined): Anthropic.ContentBlockParam[] {
  const blocks = (typeof content === 'string' ? [{ type: 'text', text: content }] : content) as Anthropic.ContentBlockParam[]
  return inWords ? [...blocks, { type: 'text', text: inWords }] : blocks
}

// Thinking, then writing the answer with what's written so far, as `claude -p`'s progress is heard.
function progressOf(onProgress: AskOptions['onProgress']) {
  let stage: AskProgress['stage'] | undefined
  let written = ''
  const say = (progress: AskProgress) => onProgress?.(progress)
  const enter = (next: AskProgress['stage']) => next !== stage && say({ stage: (stage = next) })
  return (event: Anthropic.MessageStreamEvent) => {
    if (event.type === 'content_block_start' && event.content_block.type === 'thinking' && stage !== 'writing') enter('thinking')
    if (event.type === 'content_block_start' && event.content_block.type === 'text') enter('writing')
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') say({ stage: 'writing', written: (written += event.delta.text) })
  }
}

// The statuses that are what was asked's, not the key's, kept so the studio is told them: a 401 would read as its own.
const ASKERS_OWN = [400, 413, 429]

class ClaudeApiFailure extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
  }
}

function sentenceFor(error: Anthropic.APIError): string {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError)
    return 'The Claude API refused the studio’s key: its admin needs to set ANTHROPIC_API_KEY again.'
  if (error instanceof Anthropic.RateLimitError) return 'The Claude API is asked too much just now: try again in a minute.'
  if (error instanceof Anthropic.InternalServerError) return 'The Claude API is busy just now: try again in a minute.'
  return `The Claude API answered ${error.status ?? 'nothing'}.`
}

// What went wrong, in a sentence: never the key, nor the API's own words, which a studio shows its people. Those go to
// the API's log, for whoever runs it to find why.
function failure(error: unknown): Error {
  if (error instanceof Anthropic.APIUserAbortError || !(error instanceof Anthropic.APIError)) return error as Error
  console.error(`[curlytail-ai] The Claude API answered ${error.status ?? 'nothing'}: ${error.message}`)
  return new ClaudeApiFailure(sentenceFor(error), ASKERS_OWN.includes(error.status ?? 0) ? error.status : undefined)
}

// What the answer has spent so far, as the stream says it: every token at its start, then the output as it's written.
function spentSoFar(event: Anthropic.MessageStreamEvent, usage: Anthropic.Usage | undefined): Anthropic.Usage | undefined {
  if (event.type === 'message_start') return event.message.usage
  if (event.type === 'message_delta' && usage) return { ...usage, output_tokens: event.usage.output_tokens }
  return usage
}

function answerOf(message: Anthropic.Message, held: boolean): unknown {
  if (message.stop_reason === 'refusal') throw new Error('Claude wouldn’t answer that: ask for something else.')
  if (message.stop_reason === 'max_tokens') throw new Error('The answer ran past the most Claude writes at once: ask for less.')
  const text = message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('')
  try {
    return held ? JSON.parse(text) : parseReply(text)
  } catch {
    throw new Error('Claude answered with something that isn’t JSON.')
  }
}

/** Asks Claude on the Claude API, streamed so a long answer is heard as it's written. */
export function claudeApiAsker({ apiKey, onSpent, fetch, baseURL }: ClaudeApiOptions): Ask {
  const client = new Anthropic({ apiKey, ...(fetch && { fetch }), ...(baseURL && { baseURL }) })
  return async (options, signal) => {
    const { job, model, effort } = modelOf(options)
    const format = claudeSchema(options.schema)
    const hear = progressOf(options.onProgress)
    let usage: Anthropic.Usage | undefined
    try {
      const stream = client.messages.stream(
        {
          model,
          max_tokens: MAX_TOKENS,
          thinking: { type: 'adaptive' },
          output_config: { effort, ...(format && { format: { type: 'json_schema', schema: format } }) },
          system: [{ type: 'text', text: options.system, cache_control: { type: 'ephemeral' } }],
          messages: [{ role: 'user', content: messageContent(options.content, format ? undefined : schemaInWords(options.schema)) }],
        },
        { signal },
      )
      for await (const event of stream) {
        usage = spentSoFar(event, usage)
        hear(event)
      }
      return answerOf(await stream.finalMessage(), Boolean(format))
    } catch (error) {
      throw failure(error)
    } finally {
      // An answer stopped or failed part way is counted too: what it wrote was paid for.
      if (usage) onSpent?.({ job, model, usage })
    }
  }
}
