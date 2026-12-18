// @vitest-environment node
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

const FRONT = fileURLToPath(new URL('..', import.meta.url))
let dist = ''
const install = (path: string) => join(dist, 'front', 'curlytail', path)
const appJson = () => JSON.parse(readFileSync(install('app.json'), 'utf8'))
const filesUnder = (folder: string) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))

beforeAll(async () => {
  dist = mkdtempSync(join(tmpdir(), 'harbour-front-'))
  process.env.STUDIO = 'https://studio.example.com/'
  try {
    await build({ root: FRONT, configFile: join(FRONT, 'vite.config.ts'), logLevel: 'silent', build: { outDir: dist } })
  } finally {
    delete process.env.STUDIO
  }
}, 60_000)

afterAll(() => rmSync(dist, { recursive: true, force: true }))

describe('the front page’s build', () => {
  it('is the Herald’s site: its front page and its samples, the app installed beside the page where the site keeps it', () => {
    const files = filesUnder(dist)
    expect(files).toEqual(expect.arrayContaining(['front.html', 'embed.html', 'samples/feed.json', 'front/curlytail/app.json']))
    expect(files.some((file) => file.startsWith('curlytail/'))).toBe(false)
  })

  it('installs the app for the studio STUDIO names, its files in a folder of their version, with the story page', () => {
    const { version, base, files } = appJson()
    expect(appJson()).toMatchObject({
      format: 1,
      id: 'harbour',
      name: 'Harbour Herald',
      studio: 'https://studio.example.com',
      base: `${version}/`,
      webviews: { 'story-page': `${version}/webviews/story-page/` },
      preview: '/front.html?preview&library={library}',
    })
    expect(files).toEqual(filesUnder(install(base)).sort())
    expect(files).toEqual(
      expect.arrayContaining([
        'studio/index.js',
        'studio/kit.json',
        'webviews/story-page/index.html',
        'webviews/story-page/kit.json',
        'element/build.js',
      ]),
    )
    expect(Object.keys(JSON.parse(readFileSync(install(`${base}studio/kit.json`), 'utf8')).blocks)).toEqual(
      expect.arrayContaining(['Kicker', 'SectionLabel', 'Icon', 'IconButton', 'Video', 'Iframe', 'Html']),
    )
  })

  it('has the harbour trust’s page, loading the element from the install, which loads the version app.json names', () => {
    expect(readFileSync(join(dist, 'embed.html'), 'utf8')).toContain('<script type="module" src="/front/curlytail/element.js"')
    expect(readFileSync(install('element.js'), 'utf8')).toContain("new URL('element/build.js', base)")
  })

  it('builds the kit’s studio entry to draw with the page’s own Vue and Curlytail', async () => {
    shareModules()
    const { default: entry } = await import(pathToFileURL(install(`${appJson().base}studio/index.js`)).href)
    const [story] = entry.samples
    const page = createSSRApp({ render: () => h(Widget, { kit: entry.kit, definitions: entry.widgets, data: story, context: entry.context }) })
    expect(await renderToString(page)).toContain(story.headline)
  })
})
