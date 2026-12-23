import { vi } from 'vite-plus/test'

// A stand-in for the Claude API, and for the websites a call reads, in place of `fetch`: nothing leaves this machine.
// Each message is answered as the API streams one, thinking first, then `reply`'s text a piece at a time.

export const MADE_UP_KEY = 'sk-ant-made-up-for-tests'

export interface Asked {
  headers: Headers
  body: {
    model: string
    system: { text: string; cache_control?: unknown }[]
    messages: { content: { type: string; text?: string }[] }[]
    output_config: { effort: string; format?: { type: string; schema: unknown } }
    thinking?: unknown
    stream?: boolean
  }
}

export interface Reply {
  text: string
  stop?: string
  usage?: { input_tokens: number; output_tokens: number }
  status?: number
  // The API fails part way, once the text is written: an `error` event in place of the message's end.
  breaks?: boolean
}

const ERRORS: Record<number, unknown> = {
  400: { type: 'error', error: { type: 'invalid_request_error', message: 'prompt is too long' } },
  401: { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } },
}

const OVERLOADED = { type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }

const events = (reply: Reply, model: string) => [
  {
    type: 'message_start',
    message: {
      id: 'msg_1',
      type: 'message',
      role: 'assistant',
      model,
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: reply.usage?.input_tokens ?? 1200, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
    },
  },
  { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'signature_delta', signature: 'sig' } },
  { type: 'content_block_stop', index: 0 },
  { type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } },
  ...(reply.text.match(/[^]{1,24}/g) ?? []).map((text) => ({ type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text } })),
  ...(reply.breaks
    ? [OVERLOADED]
    : [
        { type: 'content_block_stop', index: 1 },
        {
          type: 'message_delta',
          delta: { stop_reason: reply.stop ?? 'end_turn', stop_sequence: null },
          usage: { output_tokens: reply.usage?.output_tokens ?? 300 },
        },
        { type: 'message_stop' },
      ]),
]

const streamOf = (reply: Reply, model: string) =>
  new Response(
    events(reply, model)
      .map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
      .join(''),
    {
      headers: { 'content-type': 'text/event-stream' },
    },
  )

// `reply` answers each message asked, once it's ready; `sites` answers a page by its address.
export function standInClaudeApi(reply: (asked: Asked) => Reply | Promise<Reply>, sites: Record<string, [string, string]> = {}) {
  const asked: Asked[] = []
  vi.stubGlobal('fetch', async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url.startsWith('https://api.anthropic.com/v1/messages')) {
      const sent = { headers: new Headers(init.headers), body: JSON.parse(init.body as string) as Asked['body'] }
      asked.push(sent)
      const answer = await reply(sent)
      if (answer.status) return Response.json(ERRORS[answer.status], { status: answer.status })
      return streamOf(answer, sent.body.model)
    }
    const page = sites[url]
    return page ? new Response(page[1], { headers: { 'content-type': page[0] } }) : new Response('Not here', { status: 404 })
  })
  return asked
}
