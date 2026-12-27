// @vitest-environment node
import { readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { type AddressInfo } from 'node:net'
import { createServer } from 'node:http'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vite-plus/test'
import { ACCEPT_PROGRESS } from '../../src/own-login/readAnswer'
import { faceProblem, FONT_FORMATS } from '@curlytail/sdk/api'
import { kitTokens } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { MODELS, createAiApp, createAiMiddleware, modelFor } from '@curlytail/ai/node'
import {
  blockCodeProblems,
  checkNewLayout,
  checkNewWidgets,
  changeRequest,
  newLayoutRequest,
  newWidgetsRequest,
  sampleRequest,
} from '@curlytail/ai/requests'
import { kit, ofType } from '../fixtures'
import { linesOf, localSite, readerOfLocalSites, standIn, stubCommands } from './fakes'

const sampleKey = (sample: unknown) => (sample as { id?: string }).id
const samples = [{ id: 'a', type: 'seat', name: 'Hartlepool' }]
const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}

const post = (app: ReturnType<typeof createAiApp>, path: string, body: unknown, accept = 'application/json') =>
  app.request(path, { method: 'POST', headers: { 'content-type': 'application/json', accept }, body: JSON.stringify(body) })

afterEach(() => {
  delete process.env.CURLYTAIL_AI
  delete process.env.CURLYTAIL_AI_MODEL
})

describe('the AI’s routes, a stand-in answering for the model', () => {
  it('stream { progress } lines then { answer } to a request that accepts NDJSON, and { error } when it fails', async () => {
    const { ask } = standIn(() => ({ widgets: [seat], note: 'A seat card' }))
    const app = createAiApp({ tools: { ask } })
    const asked = newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] })
    const lines = await linesOf(await post(app, '/api/widgets', asked, ACCEPT_PROGRESS))
    expect(lines.slice(0, -1)).toEqual([
      { progress: { step: 'Asking Claude' } },
      { progress: { step: 'Thinking it through' } },
      { progress: { step: 'Writing Seat' } },
    ])
    expect(lines.at(-1)).toEqual({ answer: { widgets: [seat], note: 'A seat card' } })
    const failing = createAiApp({ tools: { ask: standIn(() => ({ note: 'nothing' })).ask } })
    expect((await linesOf(await post(failing, '/api/widgets', asked, ACCEPT_PROGRESS))).at(-1)).toEqual({ error: 'The AI answered without widgets.' })
  })

  it('ask new widgets with the kit first and a schema of its blocks, and answer what the kit’s checks pass', async () => {
    const { ask, asked } = standIn(() => ({ widgets: [seat], samples: [], note: 'A seat card' }))
    const request = newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] })
    const answer = (await (await post(createAiApp({ tools: { ask } }), '/api/widgets', request)).json()) as { widgets: unknown[] }
    expect(asked[0]!.system).toMatch(/<kit>\n\{"id":"votes"/)
    expect(JSON.stringify(asked[0]!.schema)).toContain('"const":"Swing"')
    expect(asked[0]).toMatchObject(MODELS.widgets.claude)
    expect('passed' in checkNewWidgets({ kit, widgets: [], samples, sampleKey }, answer)).toBe(true)
  })

  it('ask edits to a widget of a small model for a tweak and a large one for a build, told what was wrong with the last', async () => {
    const { ask, asked } = standIn(() => ({ edits: [{ op: 'set', node: 'name', path: 'props.lines', value: 2 }], note: 'Two lines' }))
    const app = createAiApp({ tools: { ask } })
    const edit = changeRequest({ prompt: 'Two lines at most', kind: 'tweak', kit, definition: seat, variant: 'base' })
    await post(app, '/api/change', edit)
    await post(app, '/api/change', { ...edit, kind: 'build', attempt: { answer: { edits: [] }, problems: ['Unknown node "nme"'] } })
    expect([asked[0]!.model, asked[1]!.model]).toEqual([MODELS.tweak.claude.model, MODELS.build.claude.model])
    expect(JSON.stringify(asked[1]!.content)).toContain('- Unknown node \\"nme\\"')
  })

  it('ask a follow-up with the turn before as context, the widget as it is now still what to change', async () => {
    const { ask, asked } = standIn(() => ({ edits: [], note: 'Bigger' }))
    const turnBefore = { prompt: 'Two lines at most', answer: 'Two lines. 1 changed (name).' }
    await post(
      createAiApp({ tools: { ask } }),
      '/api/change',
      changeRequest({ prompt: 'Make it bigger', kind: 'tweak', kit, definition: seat, variant: 'base', turnBefore }),
    )
    const [said] = (asked[0]!.content as { type: string; text?: string }[]).flatMap((block) => (block.text ? [block.text] : []))
    expect(said).toMatch(
      /<widget>\n\{"version":2,"id":"seat"[\s\S]*<turn_before>\nAsked: Two lines at most\nAnswered: Two lines\. 1 changed \(name\)\.\n<\/turn_before>[\s\S]*<request>\nMake it bigger\n<\/request>/,
    )
  })

  it('ask a layout of the library’s widgets, and answer one the kit and the library pass', async () => {
    const front = {
      version: 1,
      id: 'front',
      kind: 'layout',
      name: 'Front',
      columns: 12,
      sections: [{ repeat: true, slots: [{ id: 'all', span: {}, widget: 'seat' }] }],
    }
    const { ask } = standIn(() => ({ layout: front, note: 'One a row' }))
    const request = newLayoutRequest({ prompt: 'One a row', kit, samples, sampleKey, widgets: [seat] })
    const answer = (await (await post(createAiApp({ tools: { ask } }), '/api/layout', request)).json()) as { layout: unknown }
    expect('passed' in checkNewLayout({ kit, widgets: [seat] }, answer)).toBe(true)
  })

  it('ask a sample for a widget, and a block written as a web component it’s shown an example of', async () => {
    const { ask, asked } = standIn((options) =>
      JSON.stringify(options.schema).includes('"code"')
        ? { name: 'dial', code: 'x', note: 'A dial' }
        : { sample: { id: 'b', type: 'seat' }, note: 'A seat' },
    )
    const app = createAiApp({ tools: { ask } })
    expect(await (await post(app, '/api/sample', sampleRequest({ kit, definition: seat, widgets: [seat], samples, sampleKey }))).json()).toEqual({
      sample: { id: 'b', type: 'seat' },
      note: 'A seat',
    })
    await post(app, '/api/blocks', { prompt: 'a dial', taken: ['Swing'], tokens: ['accent'], group: 'AI blocks' })
    const blockAsked = asked[1]!
    expect(blockAsked.system).toContain('--w-accent')
    expect(blockCodeProblems(/```js\n([\s\S]*?)\n```/.exec(blockAsked.system)![1])).toEqual([])
    const unsaid = await post(app, '/api/blocks', { prompt: ' ' })
    expect([unsaid.status, await unsaid.json()]).toEqual([400, { error: 'Say what the block should be.' }])
    expect(await (await post(app, '/api/blocks', { prompt: 'a dial' })).json()).toEqual({
      error: 'Send what the block is held to: "taken", "tokens" and "group".',
    })
    const unnamed = await post(app, '/api/theme', { tokens: [] })
    expect([unnamed.status, await unnamed.json()]).toEqual([400, { error: 'Say which site to match: its address, https://…' }])
  })

  it('ask a new block again as a new one, and a changed block again with the block it changes beside the last try', async () => {
    const { ask, asked } = standIn(() => ({ name: 'dial', code: 'x', note: 'A dial' }))
    const app = createAiApp({ tools: { ask } })
    const held = { taken: [], tokens: ['accent'], group: 'AI blocks' }
    const attempt = { answer: { code: 'the failed try' }, problems: ['It imports nothing'] }
    const textOf = (index: number) => JSON.stringify(asked[index]!.content)
    const retried = await linesOf(await post(app, '/api/blocks', { ...held, prompt: 'a dial', attempt }, ACCEPT_PROGRESS))
    expect(retried[0]).toEqual({ progress: { step: 'Asking Claude for the block' } })
    expect(textOf(0)).toContain('<previous>\\nthe failed try')
    const changed = await linesOf(await post(app, '/api/blocks', { ...held, prompt: 'red', block: { code: 'the dial' }, attempt }, ACCEPT_PROGRESS))
    expect(changed[0]).toEqual({ progress: { step: 'Asking Claude to change the block' } })
    expect(textOf(1)).toContain('<previous>\\nthe dial')
    expect(textOf(1)).toContain('the failed try')
    expect(textOf(1)).toContain('<issues>\\n- It imports nothing')
  })
})

describe('the terminal the AI runs in', () => {
  it('hears a line a request: what it asks for, each step the studio is shown, and how it ended', async () => {
    const lines: string[] = []
    const app = createAiApp({ tools: { ask: standIn(() => ({ widgets: [seat], note: 'A seat card' })).ask }, log: (line) => lines.push(line) })
    await post(app, '/api/widgets', newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] }))
    expect(lines).toEqual([
      '→ /api/widgets  "A seat card"',
      '    Asking Claude',
      '    Thinking it through',
      '    Writing Seat',
      expect.stringMatching(/^✓ \/api\/widgets {2}\d+\.\ds$/),
    ])
  })
})

describe('reading a website', () => {
  let site: Awaited<ReturnType<typeof localSite>>
  beforeAll(async () => (site = await localSite()))
  afterAll(() => site.close())
  const tokens = kitTokens(kit).map(({ name }) => ({ name: `--w-${name}` }))

  it('answers /api/theme with values for the tokens asked, and the site’s font files as uploads the library can keep', async () => {
    const { ask, asked } = standIn(() => ({
      vars: { '--w-accent': '#b91c1c', '--w-font': 'Inter, sans-serif', '--w-glow': 'red' },
      note: 'Red links, Inter',
    }))
    const app = createAiApp({ tools: { ask, site: readerOfLocalSites() } })
    const answer = (await (await post(app, '/api/theme', { url: site.url, tokens })).json()) as {
      vars: Record<string, string>
      fonts: Record<string, string>[]
    }
    expect(answer.vars).toEqual({ '--w-accent': '#b91c1c', '--w-font': 'Inter, sans-serif' })
    expect(JSON.stringify(asked[0]!.content)).toContain('#b91c1c')
    const [font] = answer.fonts
    expect(font).toMatchObject({ name: 'Inter 400 normal.woff2', family: 'Inter', weight: '400', style: 'normal' })
    expect([faceProblem(font!), FONT_FORMATS[font!.name.split('.').pop()!]?.type]).toEqual([undefined, 'font/woff2'])
    expect(Buffer.from(font!.data!, 'base64').subarray(0, 4).toString()).toBe('wOF2')
  })

  it('sends new widgets the site’s outline and look, its steps said as they come', async () => {
    const { ask, asked } = standIn(() => ({ widgets: [seat], note: 'Like the site' }))
    const app = createAiApp({ tools: { ask, site: readerOfLocalSites() } })
    const request = { ...newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] }), site: site.url }
    const lines = await linesOf(await post(app, '/api/widgets', request, ACCEPT_PROGRESS))
    expect(lines[0]).toEqual({ progress: { step: '127.0.0.1: reading its styles' } })
    expect(JSON.stringify(asked[0]!.content)).toContain('Rail strike called off')
  })

  it('answers a site that can’t be read with an error sentence', async () => {
    const app = createAiApp({ tools: { ask: standIn(() => ({})).ask, site: readerOfLocalSites() } })
    const answered = await post(app, '/api/theme', { url: `${site.url}missing`, tokens })
    expect(answered.status).toBe(500)
    expect(await answered.json()).toEqual({ error: expect.stringMatching(/^127\.0\.0\.1 couldn’t be read: .*404/) })
  })
})

describe('the model each job is asked of', () => {
  let folder: string
  let path: string | undefined
  beforeAll(() => {
    folder = stubCommands()
    path = process.env.PATH
    process.env.PATH = folder
    process.env.STUB_ARGS = join(folder, 'args.txt')
    process.env.STUB_ANSWER = JSON.stringify({ widgets: [seat], note: 'A seat card' })
  })
  afterAll(() => {
    process.env.PATH = path
    delete process.env.STUB_ARGS
    delete process.env.STUB_ANSWER
    rmSync(folder, { recursive: true, force: true })
  })
  const request = () => newWidgetsRequest({ prompt: 'A seat card', kit, samples, sampleKey, widgets: [] })
  const ran = () => readFileSync(process.env.STUB_ARGS!, 'utf8').split('\n')

  it('is Claude Code on your login, told the model and effort its job has in one table', async () => {
    const answer = await (await post(createAiApp(), '/api/widgets', request())).json()
    expect(answer).toEqual({ widgets: [seat], note: 'A seat card' })
    const args = ran()
    expect(args[0]).toBe('claude')
    expect(args[args.indexOf('--model') + 1]).toBe(MODELS.widgets.claude.model)
    expect(args[args.indexOf('--effort') + 1]).toBe(MODELS.widgets.claude.effort)
  })

  it('is Codex, through the same routes, with CURLYTAIL_AI=codex', async () => {
    process.env.CURLYTAIL_AI = 'codex'
    const answer = await (await post(createAiApp(), '/api/widgets', request())).json()
    expect(answer).toEqual({ widgets: [seat], note: 'A seat card' })
    expect(ran()[0]).toBe('codex')
  })

  it('takes one model for every job from CURLYTAIL_AI_MODEL, and says an AI it doesn’t know', async () => {
    process.env.CURLYTAIL_AI_MODEL = 'claude-sonnet-5-5'
    expect([modelFor('widgets'), modelFor('theme')]).toEqual([
      { job: 'widgets', model: 'claude-sonnet-5-5', effort: 'high' },
      { job: 'theme', model: 'claude-sonnet-5-5', effort: 'low' },
    ])
    process.env.CURLYTAIL_AI = 'gemini'
    expect(await (await post(createAiApp(), '/api/widgets', request())).json()).toEqual({ error: 'CURLYTAIL_AI is "gemini": it\'s claude or codex' })
  })
})

describe('the AI’s routes as Node middleware', () => {
  it('answer a ping with the AI they ask, and leave every other path to what comes next', async () => {
    const middleware = createAiMiddleware()
    const server = createServer((req, res) => middleware(req, res, () => res.writeHead(404).end('next')))
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    try {
      expect(await (await fetch(`${at}/api/ping`)).json()).toEqual({ ok: true, ai: 'claude' })
      expect(await (await fetch(`${at}/api/libraries`)).text()).toBe('next')
    } finally {
      server.close()
    }
  })
})
