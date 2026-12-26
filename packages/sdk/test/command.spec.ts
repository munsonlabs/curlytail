// @vitest-environment node
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vite-plus/test'
import { run } from '@curlytail/sdk/command'

const APP = fileURLToPath(new URL('./fixtures/app/', import.meta.url))
const BIN = fileURLToPath(new URL('../bin/curlytail.js', import.meta.url))

const card = {
  version: 2,
  id: 'card',
  root: { id: 'root', type: 'Stack', children: [{ id: 'new', type: 'Ribbon', props: { text: 'Sale' } }] },
}

const lucide = async () => new Response(JSON.stringify({ play: [], 'chevron-right': [] }))

async function curlytail(argv: string[], cwd = APP) {
  const said: string[] = []
  const exitCode = await run(argv, { cwd, out: (line) => said.push(line), err: (line) => said.push(line), fetch: lucide })
  return { exitCode, output: said.join('\n') }
}

function widgetFiles(files: Record<string, unknown>) {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-widgets-'))
  for (const [name, value] of Object.entries(files)) writeFileSync(join(folder, name), JSON.stringify(value))
  return (name: string) => join(folder, name)
}

// Each loads the kit through a Vite server of its own: seconds on a slow machine.
describe('the curlytail command', { timeout: 30_000 }, () => {
  it("describes the kit as JSON, its .vue block loaded through the app's own Vite config", async () => {
    const { exitCode, output } = await curlytail(['describe'])
    expect(exitCode).toBe(0)
    const described = JSON.parse(output)
    expect(described.blocks.map((block: { type: string }) => block.type)).toContain('Ribbon')
    expect(Object.keys(described)).toEqual(expect.arrayContaining(['blocks', 'sources', 'themes', 'tokens', 'icons']))
  })

  it("finds the kit in a kit's own package, from the entry its package.json exports", async () => {
    const { exitCode, output } = await curlytail(['samples'], fileURLToPath(new URL('./fixtures/kit-package/', import.meta.url)))
    expect(exitCode).toBe(0)
    expect(JSON.parse(output)).toEqual([{ title: 'A kettle' }])
  })

  it("prints the kit's samples, from the studio entry the app's config names", async () => {
    const { exitCode, output } = await curlytail(['samples', '--config', 'named.config.ts'])
    expect(exitCode).toBe(0)
    expect(JSON.parse(output)).toEqual([{ title: 'A kettle' }, { title: 'A teapot' }])
  })

  it('says each widget is ok, or each problem as a line, and ends with 1 on an error', async () => {
    const at = widgetFiles({ 'card.json': card, 'broken.json': { ...card, root: { id: 'root', type: 'Marquee' } } })
    const fine = await curlytail(['validate', at('card.json')])
    expect(fine).toEqual({ exitCode: 0, output: `${at('card.json')}: ok` })
    const broken = await curlytail(['validate', at('card.json'), at('broken.json')])
    expect(broken.exitCode).toBe(1)
    expect(broken.output).toContain(`${at('card.json')}: ok`)
    expect(broken.output).toMatch(/broken\.json\n {2}error #root: .*Marquee/)
  })

  it('knows a component kept in another file named, and still fails a widget using one none of them has', async () => {
    const badge = {
      version: 2,
      kind: 'component',
      id: 'sale-badge',
      root: { id: 'badge', type: 'Ribbon', props: { text: 'Sale' } },
    }
    const usesBadge = { ...card, root: { id: 'root', type: 'Stack', children: [{ id: 'badge', type: 'sale-badge' }] } }
    const usesUnknown = { ...card, id: 'other', root: { id: 'root', type: 'Stack', children: [{ id: 'tag', type: 'price-tag' }] } }
    const at = widgetFiles({ 'badge.json': badge, 'card.json': usesBadge, 'other.json': usesUnknown })

    const fine = await curlytail(['validate', at('card.json'), at('badge.json')])
    expect(fine).toEqual({ exitCode: 0, output: `${at('card.json')}: ok\n${at('badge.json')}: ok` })
    const unknown = await curlytail(['validate', at('other.json'), at('badge.json')])
    expect(unknown.exitCode).toBe(1)
    expect(unknown.output).toMatch(/other\.json\n {2}error #tag: .*price-tag/)
  })

  it("advises an icon the kit's set hasn't got, with the names nearest it, without failing", async () => {
    const withIcon = { ...card, root: { id: 'next', type: 'Icon', props: { name: 'chevron-rigth' } } }
    const at = widgetFiles({ 'icon.json': withIcon })
    const { exitCode, output } = await curlytail(['validate', at('icon.json')])
    expect(exitCode).toBe(0)
    expect(output).toContain(
      `advice "card": "next" names the icon "chevron-rigth" (name), which lucide hasn't got, so it draws nothing: "chevron-right"`,
    )
  })

  it('brings widget files up to the version a studio writes and writes them back, leaving one already current', async () => {
    const { version: _, ...unversioned } = card
    const at = widgetFiles({ 'old.json': { widgets: [unversioned] }, 'current.json': card })
    const before = readFileSync(at('current.json'), 'utf8')
    const { exitCode, output } = await curlytail(['migrate', at('old.json'), at('current.json')])
    expect(exitCode).toBe(0)
    expect(output).toContain(`${at('current.json')}: up to date`)
    expect(JSON.parse(readFileSync(at('old.json'), 'utf8')).widgets[0].version).toBe(2)
    expect(readFileSync(at('current.json'), 'utf8')).toBe(before)
  })

  it('says, in a sentence, what to put right: no kit, no file, a file that isn’t JSON, an unknown command', async () => {
    expect(await curlytail(['describe', '--kit', 'nowhere.ts'])).toEqual({
      exitCode: 1,
      output: "This command reads your app's kit, so run it in your app's folder (or give --kit and --config): there's no kit at nowhere.ts.",
    })
    const at = widgetFiles({})
    writeFileSync(at('bad.json'), '{ nope')
    expect((await curlytail(['validate', at('bad.json')])).output).toContain("bad.json isn't JSON")
    expect(await curlytail(['validate', at('missing.json')])).toEqual({ exitCode: 1, output: `There's no file at ${at('missing.json')}.` })
    const unknown = await curlytail(['describ'])
    expect(unknown.exitCode).toBe(1)
    expect(unknown.output).toMatch(/^There's no command "describ"\.\n/)
  })

  it('says every command, and one command alone after it, plain unless asked for colour', async () => {
    for (const asked of [[], ['help'], ['--help'], ['-h']]) {
      const { exitCode, output } = await curlytail(asked)
      expect(exitCode).toBe(0)
      expect(output).toContain('validate <file>…')
      expect(output).toContain('backup <studio> <folder>')
      expect(output).toContain('CURLYTAIL_TOKEN')
    }
    const backup = await curlytail(['backup', '--help'])
    expect(backup.exitCode).toBe(0)
    expect(backup.output).toMatch(/^curlytail backup <studio> <folder>\n/)
    expect(backup.output).toContain('CURLYTAIL_OIDC_ISSUER')
    expect(backup.output).not.toContain('CURLYTAIL_FROM_')
    expect(backup.output).not.toContain('describe')
    expect(await curlytail(['help', 'backup'])).toEqual(backup)
    const validate = await curlytail(['validate', '-h'])
    expect(validate.output).toContain('--kit <file>')
    expect(validate.output).not.toContain('CURLYTAIL_')
    expect((await curlytail(['import', '--help'])).output).toContain('CURLYTAIL_FROM_…')

    expect((await curlytail([])).output).not.toContain('\u001b[')
    const said: string[] = []
    await run(['--help'], { out: (line) => said.push(line), colour: true })
    expect(said.join('\n')).toContain('\u001b[')
  })

  it('sends a studio’s token only over https, or over plain http to this machine', async () => {
    const said: string[] = []
    const talking = { env: { CURLYTAIL_TOKEN: 't' }, out: (line: string) => said.push(line), err: (line: string) => said.push(line) }
    expect(await run(['backup', 'http://studio.example.com', 'backup'], talking)).toBe(1)
    expect(await run(['import', 'https://old.example.com', 'http://new.example.com'], talking)).toBe(1)
    expect(said).toEqual([
      "http://studio.example.com is plain http: a studio's token goes only over https, or to this machine or its network.",
      "http://new.example.com is plain http: a studio's token goes only over https, or to this machine or its network.",
    ])
  })

  it('stops in a sentence, sending nothing, when the environment signs in two ways or names an issuer with no client', async () => {
    const said: string[] = []
    const talking = (env: Record<string, string>) => ({ env, out: (line: string) => said.push(line), err: (line: string) => said.push(line) })
    const both = { CURLYTAIL_TOKEN: 't', CURLYTAIL_OIDC_ISSUER: 'https://login.example.com' }
    expect(await run(['backup', 'https://studio.example.com', 'backup'], talking(both))).toBe(1)
    const issuerAlone = { CURLYTAIL_TO_OIDC_ISSUER: 'https://login.example.com' }
    expect(await run(['import', 'https://old.example.com', 'https://new.example.com'], talking(issuerAlone))).toBe(1)
    expect(said).toEqual([
      'Stopped: Set CURLYTAIL_TOKEN or CURLYTAIL_OIDC_ISSUER, not both: a script signs in with a token it has or one it asks for.',
      'Stopped: Set CURLYTAIL_TO_CLIENT_ID and CURLYTAIL_TO_CLIENT_SECRET with CURLYTAIL_TO_OIDC_ISSUER: a script signs in as a client of the provider.',
    ])
  })

  it('runs from the shell, in the app’s folder', async () => {
    const { stdout } = await promisify(execFile)('node', [BIN, 'samples'], { cwd: APP })
    expect(JSON.parse(stdout)).toEqual([{ title: 'A kettle' }])
  })
})
