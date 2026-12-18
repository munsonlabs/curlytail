import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { run } from '../src/cli'
import { installedApp } from './fixtures/installed'

let install: Awaited<ReturnType<typeof installedApp>>
beforeAll(async () => (install = await installedApp()))
afterAll(() => install.close())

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
    expect(named(answers)).toEqual(expect.arrayContaining(['list_libraries', 'list_drafts', 'save_draft', 'publish']))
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
