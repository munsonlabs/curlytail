// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Widget } from '@curlytail/core'
import { shareModules } from '@curlytail/core/shared'

const FEED = fileURLToPath(new URL('..', import.meta.url))
const REPO = fileURLToPath(new URL('../../../../..', import.meta.url))
let dist = ''
const installed = (path: string) => readFileSync(join(dist, 'curlytail', path), 'utf8')

const filesUnder = (folder: string) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))

function builtFrom(folder: string, args: string[]) {
  const { status, stderr } = spawnSync(join(REPO, 'node_modules', '.bin', 'vp'), ['build', ...args], { cwd: folder, encoding: 'utf8' })
  if (status !== 0) throw new Error(stderr)
  const built = join(FEED, 'dist')
  return Object.fromEntries(filesUnder(built).map((path) => [path, readFileSync(join(built, path), 'utf8')]))
}

beforeAll(async () => {
  dist = mkdtempSync(join(tmpdir(), 'stories-feed-'))
  await build({ root: FEED, configFile: join(FEED, 'vite.config.ts'), logLevel: 'silent', publicDir: false, build: { outDir: dist } })
}, 60_000)

afterAll(() => rmSync(dist, { recursive: true, force: true }))

describe('the feed’s build', () => {
  it('installs the kit beside the app, its app.json saying what it is and naming every file it wrote', () => {
    const appJson = JSON.parse(installed('app.json'))
    expect(appJson).toEqual({ format: 1, id: 'stories', name: 'Stories', version: expect.stringMatching(/^[0-9a-f]{12}$/), files: expect.any(Array) })
    expect(appJson.files).toEqual(
      filesUnder(join(dist, 'curlytail'))
        .filter((path) => path !== 'app.json')
        .sort(),
    )
    expect(appJson.files).toEqual(['studio/index.js', 'studio/style.css'])
  })

  it('builds the kit’s studio entry without Vue or Curlytail, asking the page that loads it for its own', () => {
    const entry = installed('studio/index.js')
    expect(entry).toContain('globalThis.__curlytail.load("vue")')
    expect(entry).toContain('globalThis.__curlytail.load("@curlytail/core")')
    expect(entry).not.toContain('__v_skip')
    expect(entry).not.toContain('data-node-id')
    expect(entry).toMatch(/export\s*\{\s*[\w$]+ as default\s*\}/)
  })

  it('draws with the page’s own Vue and Curlytail once the page has shared them', async () => {
    shareModules()
    const { default: entry } = await import(pathToFileURL(join(dist, 'curlytail', 'studio', 'index.js')).href)
    const [story] = entry.samples
    const page = createSSRApp({ render: () => h(Widget, { kit: entry.kit, definitions: entry.widgets, data: story }) })
    expect(await renderToString(page)).toContain(story.title)
  })

  it('gives the same files the same version', async () => {
    const { version } = JSON.parse(installed('app.json'))
    await build({ root: FEED, configFile: join(FEED, 'vite.config.ts'), logLevel: 'silent', publicDir: false, build: { outDir: dist } })
    expect(JSON.parse(installed('app.json')).version).toBe(version)
  }, 60_000)

  it('writes the same dist/, install included, built from the repo’s root with its config as from its own folder', () => {
    const fromItsFolder = builtFrom(FEED, [])
    const fromTheRoot = builtFrom(REPO, ['--config', join(FEED, 'vite.config.ts')])
    expect(Object.keys(fromTheRoot)).toContain('curlytail/app.json')
    expect(fromTheRoot).toEqual(fromItsFolder)
  }, 120_000)
})
