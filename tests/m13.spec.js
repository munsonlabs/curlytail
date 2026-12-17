import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import * as app from '@curlytail/core'
import * as editing from '@curlytail/core/editing'
import { SHARED_KEY, SHARED_MODULES, shareModules } from '@curlytail/core/shared'
import { createHandler } from '@curlytail/server'
import { importEntry } from '#studio/importEntry'

// Your studio's own page, while it has one: grown into createStudioApp, the studio has no App.vue, and its loading is the studio's tests'.
const App = Object.values(import.meta.glob('@target/apps/studio/src/App.vue', { eager: true, import: 'default' }))[0]

// Where the feed read its widgets, while it worked it out itself: from #140 it reads the studio its install names.
const publishedBase = Object.values(import.meta.glob('@target/examples/stories/apps/feed/src/publishedBase.{js,ts}', { eager: true, import: 'publishedBase' }))[0]

// The studio imports an app's entry by its address: here, from a made-up app's, kept in memory.
const entries = vi.hoisted(() => new Map())
vi.mock('#studio/importEntry', () => ({
  importEntry: vi.fn(async (url) => {
    if (!entries.has(url)) throw new TypeError(`Failed to fetch dynamically imported module: ${url}`)
    return { default: entries.get(url) }
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  entries.clear()
  globalThis.localStorage?.clear?.()
  delete globalThis[SHARED_KEY]
})

// A tree whose server has storage/ keeps the six-function Storage, which reads what isn't there as undefined, not null.
const SIX_FUNCTIONS = existsSync(join(process.env.TUTORIAL_TARGET ?? 'workspace', 'packages/server/src/storage'))

describe("milestone 13: the studio's server", () => {
  const storage = () => {
    const files = new Map()
    const read = async (name) => files.get(name) ?? (SIX_FUNCTIONS ? undefined : null)
    return { answers: async () => true, read, write: async (name, text) => void files.set(name, text) }
  }
  const editor = (request) => request.headers.get('x-editor') === 'yes'
  const serve = () => {
    const handle = createHandler({ auth: editor })
    const kept = storage()
    const ask = (path, init = {}) => handle(new Request(`https://studio.example.com${path}`, init), { storage: kept, page: () => new Response('the page') })
    const put = (path, headers = { 'x-editor': 'yes' }) => ask(`/api/published/${path}`, { method: 'PUT', headers, body: '{}' })
    return { ask, put }
  }

  it('answers the index never cached and a file named by its hash cached for good, both readable from any address', async () => {
    const { ask, put } = serve()
    expect((await put('stories/index.json')).status).toBe(201)
    expect((await put('stories/widgets/card.k3x9a.json')).status).toBe(201)
    const headers = async (path) => {
      const answer = await ask(path)
      return [answer.status, answer.headers.get('Cache-Control'), answer.headers.get('Access-Control-Allow-Origin')]
    }
    expect(await headers('/published/stories/index.json')).toEqual([200, 'no-cache', '*'])
    expect(await headers('/published/stories/widgets/card.k3x9a.json')).toEqual([200, 'public, max-age=31536000, immutable', '*'])
    expect(await (await ask('/published/stories/index.json')).json()).toEqual({})
  })

  it('lets any address ask before it reads, and says what is not published, to any address too', async () => {
    const { ask } = serve()
    const before = await ask('/published/stories/index.json', { method: 'OPTIONS' })
    expect(before.status).toBe(204)
    expect(before.headers.get('Access-Control-Allow-Origin')).toBe('*')
    const missing = await ask('/published/stories/index.json')
    expect(missing.status).toBe(404)
    expect(missing.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })

  it('keeps /api/ behind its lock, and writes only JSON', async () => {
    const { ask, put } = serve()
    expect((await put('stories/index.json', {})).status).toBe(403)
    expect((await ask('/published/stories/index.json')).status).toBe(404)
    const notJson = await ask('/api/published/stories/index.json', { method: 'PUT', headers: { 'x-editor': 'yes' }, body: '{ nope' })
    expect(notJson.status).toBe(400)
  })
})

describe("milestone 13: sharing the page's modules", () => {
  it('names Vue, then Curlytail’s entries, core and its editing first, whatever entries come after', () => {
    expect(SHARED_MODULES.slice(0, 3)).toEqual(['vue', '@curlytail/core', '@curlytail/core/editing'])
  })

  it('gives a build made without them the page’s own copy of each', async () => {
    shareModules()
    expect(await globalThis[SHARED_KEY].load('@curlytail/core')).toBe(app)
    expect(await globalThis[SHARED_KEY].load('@curlytail/core/editing')).toBe(editing)
    expect(typeof (await globalThis[SHARED_KEY].load('vue')).computed).toBe('function')
  })

  it('keeps the first copy shared, however often it’s called', () => {
    const first = { load: async () => ({}) }
    globalThis[SHARED_KEY] = first
    shareModules()
    expect(globalThis[SHARED_KEY]).toBe(first)
  })

  it('says a module it doesn’t share isn’t', async () => {
    shareModules()
    await expect(globalThis[SHARED_KEY].load('lodash')).rejects.toThrow("lodash isn't shared")
  })
})

describe.skipIf(!publishedBase)('milestone 13: where the feed reads its widgets', () => {
  it('is the studio’s address it was built with, ending in a slash however it was given', () => {
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: 'https://studio.example.com/published/stories/' })).toBe('https://studio.example.com/published/stories/')
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: 'https://studio.example.com/published/stories' })).toBe('https://studio.example.com/published/stories/')
  })

  it('is its own published/ when it was built with none, as in development', () => {
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: '' })).toBe('/published/')
    expect(publishedBase({ BASE_URL: '/feed/' })).toBe('/feed/published/')
  })
})

describe('milestone 13: the feed’s build', () => {
  /** The feed built as `npm run app live` builds it, in a process of its own, into a folder of its own: what's installed, by path. */
  function installed() {
    const outDir = mkdtempSync(join(tmpdir(), 'stories-feed-'))
    try {
      const run = spawnSync(process.execPath, ['scripts/build.js', process.env.TUTORIAL_TARGET ?? 'workspace', outDir], { encoding: 'utf8' })
      if (run.status !== 0) throw new Error(`The feed didn't build: ${run.stderr}`)
      const folder = join(outDir, 'curlytail')
      const paths = readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((each) => each.isFile())
        .map((each) => relative(folder, join(each.parentPath, each.name)).split(sep).join('/'))
      return Object.fromEntries(paths.map((path) => [path, readFileSync(join(folder, path), 'utf8')]))
    } finally {
      rmSync(outDir, { recursive: true, force: true })
    }
  }

  // Its files from its `base`, the folder of its version, once it has one (#115); before, beside app.json.
  const baseOf = (files) => JSON.parse(files['app.json']).base ?? ''

  it('installs the kit beside the app: app.json saying what it is and naming every file, the same files the same version', () => {
    const files = installed()
    const appJson = JSON.parse(files['app.json'])
    const base = baseOf(files)
    expect(appJson).toEqual(
      expect.objectContaining({ format: 1, id: 'stories', name: 'Stories', version: expect.stringMatching(/^[0-9a-f]{12}$/), files: expect.any(Array) }),
    )
    expect(appJson.files.map((path) => base + path)).toEqual(Object.keys(files).filter((path) => path !== 'app.json' && path.startsWith(base)).sort())
    expect(appJson.files).toContain('studio/index.js')
    expect(installed()['app.json']).toBe(files['app.json'])
  }, 120_000)

  it('builds the kit’s studio entry without Vue or Curlytail, asking the page that loads it for its own', () => {
    const files = installed()
    const studioEntry = files[`${baseOf(files)}studio/index.js`]
    expect(studioEntry).toContain('globalThis.__curlytail.load("vue")')
    expect(studioEntry).toContain('globalThis.__curlytail.load("@curlytail/core")')
    expect(studioEntry).not.toContain('data-node-id')
  }, 120_000)
})

describe.skipIf(!App)('milestone 13: the studio loading an app', () => {
  const ADDRESS = 'https://app.example.com/curlytail'
  const appJson = { format: 1, id: 'notes', name: 'Notes', version: 'a1b2c3d4e5f6', files: ['studio/index.js'] }
  const kit = app.createKit({
    id: 'notes',
    sources: [{ id: 'note', fields: { title: { type: 'string' } }, setup: ({ data }) => ({ title: computed(() => data.value.title) }) }],
  })
  const widget = (id, text) => ({ version: 2, id, match: [{ path: 'type', op: 'equals', value: id }], root: { id: 'words', type: 'Text', props: { text } } })
  const entry = { kit, samples: [{ type: 'quote', title: 'Made up' }, { type: 'note', title: 'Also made up' }], widgets: [widget('quote', 'A quote'), widget('note', 'A note')] }

  /** The app's site and the studio's own server, answering `path` (the studio's) or an address with `answers[path]`, or one ending in `*` it starts with. */
  function server(answers) {
    const asked = []
    const answerFor = (path) => answers[path] ?? Object.entries(answers).find(([key]) => key.endsWith('*') && path.startsWith(key.slice(0, -1)))?.[1]
    vi.stubGlobal('fetch', async (input, init = {}) => {
      const url = new URL(input, location.href)
      const path = url.origin === location.origin ? url.pathname : url.href
      asked.push({ path, method: init.method ?? 'GET', body: init.body, cache: init.cache })
      const answer = answerFor(path)
      if (!answer) throw new TypeError('Failed to fetch')
      const [status, body] = answer
      return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
    })
    return asked
  }

  /** Types the app's address: into its box, opening the popover it's in first when your studio keeps it in one. */
  async function typeAddress(page) {
    if (!page.find('.studio-app-address').exists()) await page.get('.studio-app-open').trigger('click')
    await page.get('.studio-app-address').setValue(ADDRESS)
    await page.get('.studio-app').trigger('submit')
    await flushPromises()
  }

  async function opened(answers = {}) {
    const asked = server({ [`${ADDRESS}/app.json`]: [200, appJson], ...answers })
    entries.set(`${ADDRESS}/studio/index.js`, entry)
    const page = mount(App, { attachTo: document.body })
    await typeAddress(page)
    return { page, asked }
  }

  /** The widgets in the studio's menu: a native `<select>`'s options, or the items of the UI kit's menu its button opens. */
  const widgetsListed = (page) => {
    const menu = page.get('.studio-widgets')
    if (menu.element.tagName === 'SELECT') return menu.findAll('option').map((option) => option.text())
    const opener = page.findAllComponents({ name: 'BaseDropdownMenu' }).find((found) => found.find('.studio-widgets').exists())
    return opener.props('items').map((item) => item.label)
  }

  it('reads the app’s app.json fresh, then imports its studio entry, and edits its widgets with its kit', async () => {
    const { page, asked } = await opened()
    expect(asked.find((request) => request.path === `${ADDRESS}/app.json`).cache).toBe('no-store')
    expect(importEntry).toHaveBeenCalledWith(`${ADDRESS}/studio/index.js`)
    expect(page.get('.studio-app-opened').text()).toContain(`Notes (a1b2c3d4e5f6), its kit from ${ADDRESS}`)
    expect(page.find('[data-widget]').exists()).toBe(true)
    page.unmount()
  })

  it('shares its own Vue and Curlytail with the entry before it imports it', async () => {
    const { page } = await opened()
    expect(await globalThis[SHARED_KEY].load('@curlytail/core')).toBe(app)
    page.unmount()
  })

  it('says why, in a sentence, when the app doesn’t answer, isn’t a build’s, or is newer than the studio', async () => {
    const said = async (answer) => {
      server(answer ? { [`${ADDRESS}/app.json`]: answer } : {})
      entries.set(`${ADDRESS}/studio/index.js`, entry)
      const page = mount(App)
      await typeAddress(page)
      expect(page.find('[data-widget]').exists()).toBe(false)
      const problem = page.get('.studio-app-problem').text()
      page.unmount()
      return problem
    }
    expect(await said()).toBe(`The app at ${ADDRESS} doesn't answer: check its address, and that it's deployed.`)
    expect(await said([404, {}])).toBe(`The app at ${ADDRESS} answered 404 for its app.json: check its address.`)
    expect(await said([200, '<!doctype html>'])).toBe(`${ADDRESS}/app.json isn't an app build's manifest ({ id, version, files }).`)
    expect(await said([200, { ...appJson, format: 2 }])).toBe(`${ADDRESS}/app.json is format 2, newer than this studio reads (1): deploy the studio again.`)
    expect(await said([200, { ...appJson, files: [] }])).toBe(`${ADDRESS}/app.json names no studio/index.js: build the app again with its studio entry.`)
  })

  it('says why when its studio entry doesn’t load, or has no kit', async () => {
    server({ [`${ADDRESS}/app.json`]: [200, appJson] })
    const page = mount(App)
    await typeAddress(page)
    expect(page.get('.studio-app-problem').text()).toBe(`${ADDRESS}/studio/index.js didn't load: Failed to fetch dynamically imported module: ${ADDRESS}/studio/index.js`)
    entries.set(`${ADDRESS}/studio/index.js`, { samples: [] })
    await typeAddress(page)
    expect(page.get('.studio-app-problem').text()).toBe(`${ADDRESS}/studio/index.js has no kit: its default export is { kit, samples, widgets }.`)
    page.unmount()
  })

  it('starts from its kit’s own widgets when nothing’s published for it', async () => {
    const { page } = await opened({ '/published/notes/index.json': [404, {}] })
    expect(page.get('.studio-app-opened').text()).toContain('its kit’s own widgets, as nothing is published at /published/notes/ yet')
    expect(widgetsListed(page)).toEqual(['quote', 'note'])
    page.unmount()
  })

  it('starts from the widgets published for the app, when there are some', async () => {
    const { files } = editing.createPublication(kit, [widget('quote', 'As published')])
    const answers = Object.fromEntries(Object.entries(files).map(([name, text]) => [`/published/notes/${name}`, [200, text]]))
    const { page } = await opened(answers)
    expect(page.get('.studio-app-opened').text()).toContain('its widgets as published at /published/notes/')
    expect(widgetsListed(page)).toEqual(['quote'])
    expect(page.get('[data-widget="quote"]').text()).toBe('As published')
    page.unmount()
  })

  it('publishes to the app’s id, a file per widget named by its hash and the index last, and says where the app reads it', async () => {
    const { page, asked } = await opened({ '/api/published/*': [201, {}] })
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const paths = asked.filter((request) => request.method === 'PUT').map((request) => request.path)
    expect(paths).toEqual([
      expect.stringMatching(/^\/api\/published\/notes\/widgets\/quote\.[a-z0-9]+\.json$/),
      expect.stringMatching(/^\/api\/published\/notes\/widgets\/note\.[a-z0-9]+\.json$/),
      '/api/published/notes/index.json',
    ])
    expect(page.get('.studio-published').text()).toContain('the app reads /published/notes/index.json')
    page.unmount()
  })

  it('says when publishing didn’t work, and writes no index', async () => {
    const { page, asked } = await opened({ '/api/published/*': [503, {}] })
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    expect(page.get('.studio-published').text()).toBe('Not published: the server answered 503.')
    expect(asked.filter((request) => request.method === 'PUT')).toHaveLength(1)
    page.unmount()
  })
})
