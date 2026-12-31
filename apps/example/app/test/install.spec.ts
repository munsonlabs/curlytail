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

const APP = fileURLToPath(new URL('..', import.meta.url))
const REPO = fileURLToPath(new URL('../../../..', import.meta.url))
let dist = ''
const appJson = () => JSON.parse(readFileSync(join(dist, 'curlytail', 'app.json'), 'utf8'))
const installed = (path: string) => readFileSync(join(dist, 'curlytail', appJson().base, path), 'utf8')

const filesUnder = (folder: string) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))

function builtFrom(folder: string, args: string[]) {
  const { status, stderr } = spawnSync(join(REPO, 'node_modules', '.bin', 'vp'), ['build', ...args], { cwd: folder, encoding: 'utf8' })
  if (status !== 0) throw new Error(stderr)
  const built = join(APP, 'dist')
  // The samples are dated from when they're built, so a story reads as new on the site; the rest is the same each time.
  const kept = filesUnder(built).filter((path) => !path.startsWith('samples/'))
  return Object.fromEntries(kept.map((path) => [path, readFileSync(join(built, path), 'utf8')]))
}

beforeAll(async () => {
  dist = mkdtempSync(join(tmpdir(), 'example-app-'))
  await build({ root: APP, configFile: join(APP, 'vite.config.ts'), logLevel: 'silent', publicDir: false, build: { outDir: dist } })
}, 60_000)

afterAll(() => rmSync(dist, { recursive: true, force: true }))

describe('the example app’s build', () => {
  it('installs the kit beside the app in a folder of its version, its app.json saying which and naming every file in it', () => {
    const { version, base, files } = appJson()
    expect(appJson()).toMatchObject({
      format: 1,
      id: 'example',
      name: 'Example',
      version: expect.stringMatching(/^[0-9a-f]{12}$/),
      base: `${version}/`,
      webviews: { 'story-page': `${version}/webviews/story-page/`, clips: `${version}/webviews/clips/` },
      preview: '/?preview&library={library}',
    })
    expect(files).toEqual(filesUnder(join(dist, 'curlytail', base)).sort())
    expect(files).toEqual(
      expect.arrayContaining([
        'studio/index.js',
        'studio/kit.json',
        'studio/style.css',
        'webviews/story-page/index.html',
        'webviews/story-page/kit.json',
        'webviews/clips/index.html',
        'webviews/clips/kit.json',
        'element/build.js',
        'element/build.css',
      ]),
    )
    expect(Object.keys(JSON.parse(installed('studio/kit.json')).blocks)).toEqual(
      expect.arrayContaining(['Kicker', 'SectionLabel', 'AdSlot', 'Icon', 'IconButton', 'Video', 'Iframe', 'Html']),
    )
    expect(Object.keys(JSON.parse(installed('webviews/story-page/kit.json')).blocks)).toContain('PageSpot')
    expect(Object.keys(JSON.parse(installed('webviews/clips/kit.json')).blocks)).toContain('ClipArea')
    expect(Object.keys(JSON.parse(installed('webviews/clips/kit.json')).sources)).toEqual(expect.arrayContaining(['clip', 'screen']))
  })

  it('builds the story page into the install, its files from its own folder, told its install is three folders up', () => {
    const page = installed('webviews/story-page/index.html')
    const script = /src="\.\/([^"]+\.js)"/.exec(page)?.[1]
    expect(script).toBeDefined()
    expect(installed(`webviews/story-page/${script}`)).toMatch(/["'`]\.\.\/\.\.\/\.\.\/["'`]/)
  })

  it('writes the samples as a live domain: the stories’ feed in pages, each naming the next, and the editions', () => {
    const sample = (name: string) => JSON.parse(readFileSync(join(dist, 'samples', name), 'utf8'))
    const pages = filesUnder(join(dist, 'samples')).filter((name) => name.startsWith('feed'))
    expect(pages.length).toBeGreaterThan(3)
    expect([sample('feed.json').stories.length, sample('feed.json').next, sample('feed-2.json').next]).toEqual([15, 'feed-2.json', 'feed-3.json'])
    expect(sample(`feed-${pages.length}.json`).next).toBeUndefined()
    expect(sample('editions.json').editions.length).toBeGreaterThan(0)
  })

  it('has an embed page loading the element from the install, which loads the version app.json names', () => {
    expect(readFileSync(join(dist, 'embed.html'), 'utf8')).toContain('<script type="module" src="/curlytail/element.js"')
    expect(readFileSync(join(dist, 'curlytail', 'element.js'), 'utf8')).toContain("new URL('element/build.js', base)")
  })

  it('builds the kit’s studio entry without Vue or Curlytail, asking the page that loads it for its own', () => {
    const entry = installed('studio/index.js')
    expect(entry).toContain('globalThis.__curlytail.load("vue")')
    expect(entry).toContain('globalThis.__curlytail.load("@curlytail/core")')
    expect(entry).not.toContain('__v_skip')
    expect(entry).not.toContain('data-node-id')
    expect(entry).toMatch(/export\s*\{\s*[\w$]+ as default\s*\}/)
  })

  it('draws with the page’s own Vue and Curlytail once the page has shared them, its icons and videos as a studio does', async () => {
    shareModules({ '@curlytail/core/icon': () => import('@curlytail/core/icon'), '@curlytail/core/video': () => import('@curlytail/core/video') })
    const { default: entry } = await import(pathToFileURL(join(dist, 'curlytail', appJson().base, 'studio', 'index.js')).href)
    const [story] = entry.samples
    const page = createSSRApp({ render: () => h(Widget, { kit: entry.kit, definitions: entry.widgets, data: story, context: entry.context }) })
    expect(await renderToString(page)).toContain(story.headline)
  })

  it('gives the same files the same version', async () => {
    const { version } = appJson()
    await build({ root: APP, configFile: join(APP, 'vite.config.ts'), logLevel: 'silent', publicDir: false, build: { outDir: dist } })
    expect(appJson().version).toBe(version)
  }, 60_000)

  it('writes the same dist/, install included, built from the repo’s root with its config as from its own folder', () => {
    const fromItsFolder = builtFrom(APP, [])
    const fromTheRoot = builtFrom(REPO, ['--config', join(APP, 'vite.config.ts')])
    expect(Object.keys(fromTheRoot)).toContain('curlytail/app.json')
    expect(fromTheRoot).toEqual(fromItsFolder)
  }, 120_000)
})
