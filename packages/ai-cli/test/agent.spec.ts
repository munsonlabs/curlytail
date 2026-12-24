import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { run } from '../src/cli'
import { installedApp } from './fixtures/installed'
import { type KeptLibrary, keptLibrary } from './fixtures/keptLibrary'

let install: Awaited<ReturnType<typeof installedApp>>
let studio: KeptLibrary
beforeAll(async () => {
  install = await installedApp()
  studio = await keptLibrary()
})
afterAll(() => {
  install.close()
  studio.close()
})

const story = { version: 2, id: 'story', name: 'Story', root: { id: 'title', type: 'Text', props: { text: 'Rail strike called off' } } }

// An agent of the test's own, in this process, talking to `curlytail-ai mcp` a line at a time: its answers by id.
async function agentAsks(args: string[], messages: object[]) {
  const input = new PassThrough()
  const output = new PassThrough()
  let written = ''
  output.on('data', (chunk) => (written += chunk))
  const ended = run(['mcp', ...args], { input, output, err: () => {} })
  for (const message of messages) input.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
  input.end()
  expect(await ended).toBe(0)
  const answers = written
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as { id: number; result: any })
  return Object.fromEntries(answers.map((answer) => [answer.id, answer.result]))
}

const calling = (id: number, name: string, args: object = {}) => ({ id, method: 'tools/call', params: { name, arguments: args } })

describe('curlytail-ai mcp, the kit of an app where it’s installed', () => {
  it('lists its tools to an MCP client, and describes the kit and checks a widget, as the studio checks it', async () => {
    const answers = await agentAsks(
      ['--app', install.address],
      [
        { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
        { id: 2, method: 'tools/list' },
        calling(3, 'describe_kit'),
        calling(4, 'validate_widget', { widget: story }),
        calling(5, 'validate_widget', { widget: { ...story, root: { id: 'title', type: 'Nope' } } }),
      ],
    )
    expect(answers[1].serverInfo.name).toBe('curlytail-ai')
    expect(answers[2].tools.map((tool: { name: string }) => tool.name)).toEqual(['describe_kit', 'list_samples', 'validate_widget', 'edit_widget'])
    expect(JSON.parse(answers[3].content[0].text).id).toBe('news')
    expect(answers[4].content[0].text).toBe('ok')
    expect(answers[5]).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('Nope') }] })
  })

  it('has the studio’s tools too with --studio, and make_live only with --allow-live', async () => {
    const studio = ['--app', install.address, '--studio', 'https://studio.example.com']
    const named = (answers: Awaited<ReturnType<typeof agentAsks>>) => answers[1].tools.map((tool: { name: string }) => tool.name)
    const answers = await agentAsks(studio, [{ id: 1, method: 'tools/list' }])
    expect(named(answers)).toEqual(
      expect.arrayContaining([
        'list_libraries',
        'list_drafts',
        'save_draft',
        'read_theme',
        'save_theme',
        'list_layouts',
        'save_layout',
        'add_image',
        'preview_widget',
        'publish',
      ]),
    )
    expect(named(answers)).not.toContain('make_live')
    expect(named(await agentAsks([...studio, '--allow-live'], [{ id: 1, method: 'tools/list' }]))).toContain('make_live')
  })

  it('says, in a sentence, when it’s given no app or one that isn’t there', async () => {
    const said: string[] = []
    const err = (line: string) => said.push(line)
    expect(await run(['mcp'], { err })).toBe(1)
    expect(await run(['mcp', '--app', `${install.origin}/elsewhere`], { err })).toBe(1)
    expect(said).toEqual([
      'Name the app whose kit it uses: --app, the address of the folder its app.json is in.',
      `${install.origin}/elsewhere/app.json answered 404.`,
    ])
  })
})

const chromiumInstalled = await import('playwright').then(
  ({ chromium }) => import('node:fs').then(({ existsSync }) => existsSync(chromium.executablePath())),
  () => false,
)

// A PNG of one pixel, as base64.
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

describe('curlytail-ai mcp, building from a design in a studio', () => {
  const inStudio = () => ['--app', install.address, '--studio', studio.base]

  it('sets a design’s variables as the kit’s tokens over the library’s look, refusing a name or a value the kit can’t take', async () => {
    const answers = await agentAsks(inStudio(), [
      calling(1, 'save_theme', { library: 'news', vars: { accent: '#0f766e', '--w-font': 'Inter, sans-serif' } }),
      calling(2, 'save_theme', { library: 'news', vars: { '--w-glow': '#fff', '--w-bg': 'url(https://example.com/x.png)' } }),
    ])
    expect(answers[1].content[0].text).toBe("Saved 2 tokens to news's look.")
    expect(answers[2]).toMatchObject({ isError: true, content: [{ text: expect.stringContaining("--w-glow isn't one of the kit's tokens") }] })
    expect(answers[2].content[0].text).toContain('--w-bg: "url(https://example.com/x.png)" isn\'t a value a token takes')
    const [read] = Object.values(await agentAsks(inStudio(), [calling(1, 'read_theme', { library: 'news' })]))
    expect(JSON.parse(read.content[0].text)).toEqual({ '--w-text': '#111111', '--w-accent': '#0f766e', '--w-font': 'Inter, sans-serif' })
  })

  it('saves a whole page as a layout beside the library’s others, and refuses one that isn’t valid', async () => {
    const front = { version: 1, id: 'front', kind: 'layout', name: 'Front', columns: 12, sections: [{ slots: [{ id: 'lead' }] }] }
    const answers = await agentAsks(inStudio(), [
      calling(1, 'save_layout', { library: 'news', layout: front }),
      calling(2, 'save_layout', { library: 'news', layout: { ...front, id: 'broken', columns: 40 } }),
    ])
    expect(answers[1].content[0].text).toBe('Saved layout front to news.')
    expect(answers[2]).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('Columns must be a whole number from 1 to 24') }] })
    const [listed] = Object.values(await agentAsks(inStudio(), [calling(1, 'list_layouts', { library: 'news' })]))
    expect(JSON.parse(listed.content[0].text).map((layout: { id: string }) => layout.id)).toEqual(['front'])
  })

  it('keeps a picture as the library’s own image, answering its whole address, and refuses one of no kind it keeps', async () => {
    const answers = await agentAsks(inStudio(), [
      calling(1, 'add_image', { library: 'news', name: 'Hero', type: 'image/png', data: PIXEL }),
      calling(2, 'add_image', { library: 'news', name: 'hero.tiff', data: PIXEL }),
      calling(3, 'add_image', { library: 'news', url: 'http://example.com/hero.png' }),
    ])
    expect(answers[1].content[0].text).toMatch(
      new RegExp(`^Kept Hero.png in news's images. A widget draws it from ${studio.base}/published/news/images/hero\\.\\w{7}\\.png$`),
    )
    expect(answers[2]).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/^Not kept: say what kind of image hero.tiff is/) }] })
    expect(answers[3]).toMatchObject({ isError: true, content: [{ text: 'Not kept: Give an https address, or the image’s bytes in data.' }] })
  })

  it.skipIf(!chromiumInstalled)('pictures a widget as the library draws it, with its look and the app’s sample, as an image', async () => {
    const answers = await agentAsks(inStudio(), [calling(1, 'preview_widget', { library: 'news', widget: story, width: 320 })])
    expect(answers[1].content).toEqual([
      { type: 'text', text: 'story, drawn 320px wide.' },
      { type: 'image', mimeType: 'image/png', data: expect.stringMatching(/^iVBORw0KGgo/) },
    ])
  })

  it('refuses to picture a widget that isn’t valid, saying why', async () => {
    const answers = await agentAsks(inStudio(), [
      calling(1, 'preview_widget', { library: 'news', widget: { ...story, root: { id: 'title', type: 'Nope' } } }),
    ])
    expect(answers[1]).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/^Not drawn: it isn't valid[\s\S]*Nope/) }] })
  })
})

describe('the kit’s commands from a terminal', () => {
  it('print the edits the kit allows, and apply edits to a widget’s file, writing it back while it’s valid', async () => {
    const said: string[] = []
    expect(await run(['schema', '--app', install.address], { out: (line) => said.push(line) })).toBe(0)
    expect(JSON.parse(said[0]!)).toMatchObject({ type: 'array' })
    const path = join(mkdtempSync(join(tmpdir(), 'curlytail-edit-')), 'story.json')
    const edits = join(path, '..', 'edits.json')
    writeFileSync(path, JSON.stringify(story))
    writeFileSync(edits, JSON.stringify([{ op: 'set', node: 'title', path: 'props.lines', value: 2 }]))
    expect(await run(['edit', path, edits, '--app', install.address], { out: (line) => said.push(line) })).toBe(0)
    expect(JSON.parse(readFileSync(path, 'utf8')).root.props).toEqual({ text: 'Rail strike called off', lines: 2 })
    const input = new PassThrough()
    input.end('not json')
    const errors: string[] = []
    expect(await run(['edit', path, '-', '--app', install.address], { input, err: (line) => errors.push(line) })).toBe(1)
    expect(errors).toEqual(["What came on stdin isn't JSON."])
  })
})
