// @vitest-environment node
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { vi } from 'vite-plus/test'
import { createHandler } from '@curlytail/server'
import ai from '@curlytail/ai/server'
import { MODELS } from '@curlytail/ai/node'
import { newWidgetsRequest } from '@curlytail/ai/requests'
import { kitTokens } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { ACCEPT_PROGRESS } from '../../src/own-login/readAnswer'
import { kit, ofType } from '../fixtures'
import { linesOf } from '../node/fakes'
import { MADE_UP_KEY, standInClaudeApi } from './claudeApi'

const storage = {
  read: async () => undefined,
  readBytes: async () => undefined,
  write: async () => {},
  writeBytes: async () => {},
  list: async () => [],
  remove: async () => {},
}

const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}
const samples = [{ id: 'a', type: 'seat', name: 'Hartlepool' }]
const sampleKey = (sample: unknown) => (sample as { id?: string }).id
const widgetsAsked = () => newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] })

const SITE = {
  'https://news.example.com/': ['text/html', '<html><head><link rel="stylesheet" href="/site.css"></head><body><h1>News</h1></body></html>'],
  'https://news.example.com/site.css': ['text/css', 'body { font-family: Georgia, serif; color: #111 } a { color: #b91c1c }'],
} satisfies Record<string, [string, string]>

// A studio's API with the AI's server part, holding the key or not, someone signed in.
function api(env: Record<string, string> = { ANTHROPIC_API_KEY: MADE_UP_KEY }) {
  const handler = createHandler({ auth: () => ({ person: 'ada@example.com' }), modules: [ai] })
  return async (path: string, body?: unknown, accept = 'application/json') =>
    (await handler.fetch(
      new Request(`https://api.example.com${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { 'content-type': 'application/json', accept },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
      { storage, env },
    ))!
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the AI answered by the API itself, on the Claude API', () => {
  it('says it answers the AI when it holds a key, and hands nothing on to the Claude API when it holds none', async () => {
    expect(await (await api()('/api/ai/hosted')).json()).toMatchObject({ hosted: true })
    const asked = standInClaudeApi(() => ({ text: '{}' }))
    const without = api({})
    expect(await (await without('/api/ai/hosted')).json()).toEqual({ hosted: false })
    const refused = await without('/api/ai/widgets', widgetsAsked())
    expect([refused.status, ((await refused.json()) as { error: string }).error]).toEqual([404, expect.stringContaining('Settings → AI')])
    expect(asked).toEqual([])
  })

  it('asks new widgets of the job’s model, the kit cached first, and the widget schema in words, as it refers to itself', async () => {
    const asked = standInClaudeApi(() => ({ text: JSON.stringify({ widgets: [seat], note: 'A seat card' }) }))
    const answered = await api()('/api/ai/widgets', widgetsAsked())
    expect(await answered.json()).toEqual({ widgets: [seat], note: 'A seat card' })
    const [{ headers, body }] = asked as [(typeof asked)[0]]
    expect(headers.get('authorization')).toBe(`Bearer ${MADE_UP_KEY}`)
    expect([body.model, body.output_config.effort, body.thinking]).toEqual([
      MODELS.widgets.claude.model,
      MODELS.widgets.claude.effort,
      { type: 'adaptive' },
    ])
    expect(body.system[0]).toMatchObject({ text: expect.stringMatching(/<kit>\n\{"id":"votes"/), cache_control: { type: 'ephemeral' } })
    expect(body.output_config.format).toBeUndefined()
    expect(body.messages[0]!.content.at(-1)!.text).toMatch(/^Answer with one JSON value .*<schema>/s)
  })

  it('holds a site’s look to its schema as structured output, every object closed, a limit it can’t hold said, and reads the site by its public name', async () => {
    const tokens = kitTokens(kit).map(({ name }) => ({ name: `--w-${name}` }))
    const asked = standInClaudeApi(() => ({ text: JSON.stringify({ vars: { '--w-accent': '#b91c1c' }, note: 'Red links' }) }), SITE)
    const answered = await api()('/api/ai/theme', { url: 'https://news.example.com/', tokens })
    expect(await answered.json()).toMatchObject({ vars: { '--w-accent': '#b91c1c' }, fonts: [] })
    const { model, output_config } = asked[0]!.body
    expect([model, output_config.effort]).toEqual([MODELS.theme.claude.model, MODELS.theme.claude.effort])
    expect(output_config.format).toMatchObject({ type: 'json_schema', schema: { type: 'object', additionalProperties: false } })
    const colour = (output_config.format!.schema as { properties: { vars: { properties: Record<string, unknown> } } }).properties.vars.properties[
      '--w-bg'
    ]
    expect(colour).toEqual({ type: 'string', description: '(pattern "^light-dark\\\\(.+\\\\)$")' })
    const local = await api()('/api/ai/theme', { url: 'http://127.0.0.1:8080/', tokens })
    expect(((await local.json()) as { error: string }).error).toMatch(/isn't on the public internet/)
  })

  it('streams each step as it comes to a request that accepts NDJSON, then the answer, so a minute’s answer never sits quiet', async () => {
    standInClaudeApi(() => ({ text: JSON.stringify({ widgets: [seat], note: 'A seat card' }) }))
    const lines = await linesOf(await api()('/api/ai/widgets', widgetsAsked(), ACCEPT_PROGRESS))
    expect(lines.slice(0, 3)).toEqual([
      { progress: { step: 'Asking Claude' } },
      { progress: { step: 'Thinking it through' } },
      { progress: { step: 'Writing the widgets' } },
    ])
    expect(lines).toContainEqual({ progress: { step: 'Writing Seat' } })
    expect(lines.at(-1)).toEqual({ answer: { widgets: [seat], note: 'A seat card' } })
  })

  it('says in a sentence what the Claude API refused, never the key, nor an answer it cut short', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    standInClaudeApi(() => ({ text: '', status: 401 }))
    const refused = await linesOf(await api()('/api/ai/widgets', widgetsAsked(), ACCEPT_PROGRESS))
    expect(refused.at(-1)).toEqual({ error: expect.stringContaining('refused the studio’s key') })
    expect(JSON.stringify(refused)).not.toContain(MADE_UP_KEY)
    standInClaudeApi(() => ({ text: '{"widgets": [', stop: 'max_tokens' }))
    const cut = await (await api()('/api/ai/widgets', widgetsAsked())).json()
    expect(cut).toEqual({ error: expect.stringContaining('ran past the most') })
  })

  it('logs what the Claude API said of a request it refused, and answers with its status, so its admin can find why', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    standInClaudeApi(() => ({ text: '', status: 400 }))
    const refused = await api()('/api/ai/widgets', widgetsAsked())
    expect([refused.status, await refused.json()]).toEqual([400, { error: 'The Claude API answered 400.' }])
    expect(logged).toHaveBeenCalledWith(expect.stringMatching(/^\[curlytail-ai\] The Claude API answered 400: .*prompt is too long/))
  })
})
