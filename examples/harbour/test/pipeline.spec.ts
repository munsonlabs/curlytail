// @vitest-environment node
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { widgets } from 'harbour-kit'
import { environmentsFrom } from '../scripts/environments.ts'
import { INSTALL, pipeline } from '../scripts/steps.ts'
import { checkBeforeSwitching } from '../scripts/switching.ts'
import { aSite, aStudio, reachStudios } from './studios'

const FRONT = fileURLToPath(new URL('../apps/front/', import.meta.url))
let folder = ''
let built = ''
const closing: (() => void)[] = []
const within = (name: string) => mkdtempSync(join(folder, `${name}-`))
const filesIn = (at: string) =>
  Object.fromEntries(
    readdirSync(at, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .map((file) => [relative(at, file).split(sep).join('/'), readFileSync(file, 'utf8')]),
  )

// What's uploaded where the environments' libraries name their app, built before the Kicker was taken out.
async function uploaded() {
  const site = await aSite(built)
  closing.push(site.close)
  return `${site.address}/${INSTALL}`
}

async function studioWith(environment: string, library?: { app: string; widgets: typeof widgets }) {
  const studio = await aStudio(within('studio'), environment)
  closing.push(studio.close)
  if (library) await studio.live('herald', library.app, library.widgets)
  return studio.address
}

// A build whose kit can't draw the Herald's Kicker: what a change to the app that dropped it would build.
function withoutKicker(from: string) {
  const copy = within('built')
  cpSync(from, copy, { recursive: true })
  const install = join(copy, INSTALL)
  const { base } = JSON.parse(readFileSync(join(install, 'app.json'), 'utf8'))
  const kitFile = join(install, base, 'studio', 'kit.json')
  const kit = JSON.parse(readFileSync(kitFile, 'utf8'))
  delete kit.blocks.Kicker
  writeFileSync(kitFile, JSON.stringify(kit))
  return copy
}

beforeAll(async () => {
  reachStudios()
  folder = mkdtempSync(join(tmpdir(), 'harbour-pipeline-'))
  built = join(folder, 'built')
  await build({ root: FRONT, configFile: join(FRONT, 'vite.config.ts'), logLevel: 'silent', build: { outDir: built } })
}, 60_000)

afterAll(() => {
  vi.unstubAllGlobals()
  closing.forEach((close) => close())
  rmSync(folder, { recursive: true, force: true })
})

describe('the Herald’s pipeline', () => {
  it('reads each environment and its studio as a CI service gives them', () => {
    expect(environmentsFrom({ ENVIRONMENTS: 'staging production', CURLYTAIL_STUDIO_PRODUCTION: ' https://studio.example.com ' })).toEqual([
      { name: 'staging', studio: undefined },
      { name: 'production', studio: 'https://studio.example.com' },
    ])
    expect(environmentsFrom({}).map((each) => each.name)).toEqual(['staging', 'production'])
  })

  it('checks the build against each environment’s studio, then writes a folder for each that differs only in app.json', async () => {
    const app = await uploaded()
    const environments = [
      { name: 'staging', studio: await studioWith('staging', { app, widgets }) },
      { name: 'production', studio: await studioWith('production', { app, widgets }) },
    ]
    const out = within('out')
    const said: string[] = []
    expect(await pipeline({ built, out, version: '5.2.0', environments, say: (line) => said.push(line) })).toEqual([])
    expect(said).toContain('   staging: 1 live and preview releases checked against it')
    const [staging, production] = ['staging', 'production'].map((name) => filesIn(join(out, 'deploy', name, '5.2.0')))
    expect(Object.keys(staging!).filter((path) => staging![path] !== production![path])).toEqual([`${INSTALL}/app.json`])
    const studioOf = (files: Record<string, string>) => JSON.parse(files[`${INSTALL}/app.json`]!).studio
    expect([studioOf(staging!), studioOf(production!)]).toEqual(environments.map((each) => each.studio))
    expect(staging!['version.txt']).toBe('5.2.0\n')
  })

  it('stops before deploying a build that can’t draw a live widget, naming the environment, the library, its release and the widget', async () => {
    const app = await uploaded()
    const environments = [
      { name: 'staging', studio: await studioWith('staging') },
      { name: 'production', studio: await studioWith('production', { app, widgets }) },
    ]
    const out = within('out')
    const problems = await pipeline({ built: withoutKicker(built), out, version: '5.3.0', environments })
    expect(problems).toEqual([expect.stringMatching(/^production: herald's live release 1: .*can't draw Story card.*Kicker/)])
    expect(readdirSync(out)).toEqual(['dist'])
  })

  it('stops when a studio can’t be asked, and names none on this machine once it’s deployed', async () => {
    const asked = await pipeline({ built, out: within('out'), version: '5.4.0', environments: [{ name: 'staging', studio: 'http://127.0.0.1:9' }] })
    expect(asked).toEqual([expect.stringMatching(/^staging: The studio at http:\/\/127\.0\.0\.1:9 couldn't be asked/)])
    const out = within('out')
    const named = await pipeline({ built, out, version: '5.4.0', environments: [{ name: 'local' }] })
    expect(named).toEqual([])
    expect(JSON.parse(readFileSync(join(out, 'deploy', 'local', '5.4.0', INSTALL, 'app.json'), 'utf8')).studio).toBe(
      'https://local.studio.example.com',
    )
  })
})

describe('switching an environment to a version already uploaded', () => {
  async function aRollback() {
    const studio = await studioWith('production', { app: await uploaded(), widgets })
    const older = await aSite(withoutKicker(built))
    closing.push(older.close)
    return { studio, install: `${older.address}/${INSTALL}` }
  }

  it('switches a version that draws everything live, saying how much it checked', async () => {
    const studio = await studioWith('production', { app: await uploaded(), widgets })
    expect(await checkBeforeSwitching({ install: await uploaded(), studio, block: true })).toEqual({
      switching: true,
      said: [expect.stringMatching(/^1 live and preview releases checked against/)],
    })
  })

  it('only warns by default, so a rollback in a hurry goes ahead', async () => {
    const { said, switching } = await checkBeforeSwitching(await aRollback())
    expect(switching).toBe(true)
    expect(said.slice(1)).toEqual(['Switching anyway:', expect.stringMatching(/^ {2}herald's live release 1: .*Kicker/)])
  })

  it('stops in block mode, unless a reason is forced through, which it says', async () => {
    const rollback = await aRollback()
    const blocked = await checkBeforeSwitching({ ...rollback, block: true })
    expect([blocked.switching, blocked.said[1]]).toEqual([false, 'Not switching:'])
    const forced = await checkBeforeSwitching({ ...rollback, block: true, forcedBecause: ' Incident 42: the new build crashes on launch ' })
    expect([forced.switching, forced.said[1]]).toEqual([true, 'Switching anyway (forced: Incident 42: the new build crashes on launch):'])
  })
})
