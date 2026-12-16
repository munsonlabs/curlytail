import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import * as vue from 'vue'
import { nextTick } from 'vue'
import * as curlytail from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { JsonEditor } from '@munsonlabs/jsonpad'
import App from '../src/App.vue'
import { importEntry } from '../src/install/importEntry'
import { ADDRESS, appJson, entry } from './fixtures/app'
import { studioKit } from './fixtures/kit'
import { quoteSample, sample, sampleStory } from './fixtures/sample'

const entries = vi.hoisted(() => new Map<string, unknown>())
vi.mock('../src/install/importEntry', () => ({
  importEntry: vi.fn(async (url: string) => {
    if (!entries.has(url)) throw new TypeError(`Failed to fetch dynamically imported module: ${url}`)
    return { default: entries.get(url) }
  }),
}))

type Answer = [status: number, body: unknown]

/** The servers, answering `path` (the studio's own) or address with `answers[path]`, or one ending in `*` it starts with, or not at all. */
function server(answers: Record<string, Answer>) {
  const asked: { path: string; method: string; body?: string; cache?: RequestCache }[] = []
  const answerFor = (path: string) =>
    answers[path] ?? Object.entries(answers).find(([key]) => key.endsWith('*') && path.startsWith(key.slice(0, -1)))?.[1]
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const url = new URL(input, location.href)
    const path = url.origin === location.origin ? url.pathname : url.href
    asked.push({ path, method: init.method ?? 'GET', body: init.body as string | undefined, cache: init.cache })
    const answer = answerFor(path)
    if (!answer) throw new TypeError('Failed to fetch')
    const [status, body] = answer
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  })
  return asked
}

const HEALTHY: Record<string, Answer> = { '/api/health': [200, { ok: true, storage: true }] }

const openAddress = async (page: ReturnType<typeof mount>) => {
  if (!page.find('.studio-app-address').exists()) await page.get('.studio-app-open').trigger('click')
}

async function typeAddress(page: ReturnType<typeof mount>, address = ADDRESS) {
  await openAddress(page)
  await page.get('.studio-app-address').setValue(address)
  await page.get('.studio-app').trigger('submit')
  await flushPromises()
}

/** The studio with the made-up app loaded from its address, its server answering `answers` too. */
async function opened(answers: Record<string, Answer> = {}) {
  const asked = server({ ...HEALTHY, [`${ADDRESS}/app.json`]: [200, appJson], ...answers })
  entries.set(`${ADDRESS}/studio/index.js`, entry)
  const page = mount(App)
  await typeAddress(page)
  return { page, asked }
}

const published = (asked: ReturnType<typeof server>) => asked.filter((request) => request.method === 'PUT')

/** The items of the pegboard menu opened by the button of `trigger`'s class, as its own tests read a menu's items. */
const menuItems = (page: ReturnType<typeof mount>, trigger: string) =>
  page
    .findAllComponents({ name: 'BaseDropdownMenu' })
    .find((menu) => menu.find(trigger).exists())!
    .props('items') as BaseMenuItem[]
const options = (page: ReturnType<typeof mount>, trigger: string) => menuItems(page, trigger).map((item) => item.label)
async function pick(page: ReturnType<typeof mount>, trigger: string, label: string) {
  menuItems(page, trigger).find((item) => item.label === label)!.onSelect!(new Event('select'))
  await nextTick()
}
/** The jsonpad editor of `box`'s class once it's loaded: its text is its `modelValue`, and typing into it is setting that. */
const jsonBox = (page: ReturnType<typeof mount>, box: string) =>
  vi.waitFor(() => {
    const editor = page.findAllComponents(JsonEditor).find((found) => found.classes(box))
    if (!editor) throw new Error(`No ${box} yet`)
    return editor
  })
const typeJson = async (page: ReturnType<typeof mount>, box: string, text: string) => (await jsonBox(page, box)).setValue(text)
const choice = (page: ReturnType<typeof mount>, group: string, label: string) => page.get(`[aria-label="${group}: ${label}"]`)

// A laptop's window: room for the panels on both sides of the preview.
beforeEach(() => vi.stubGlobal('innerWidth', 1440))

afterEach(() => {
  vi.unstubAllGlobals()
  entries.clear()
  localStorage.clear()
})

describe('the studio’s app', () => {
  it('says to enter an app’s address while none is loaded', async () => {
    server(HEALTHY)
    const page = mount(App)
    await flushPromises()
    expect(page.get('.studio-name').text()).toBe('Curlytail')
    expect(page.get('.studio-app-none').text()).toContain('Enter an app’s address')
    expect(page.find('.studio-preview').exists()).toBe(false)
  })

  it('keeps the address in a popover, opened from the bar or from the empty page’s button', async () => {
    server(HEALTHY)
    const page = mount(App)
    await flushPromises()
    expect(page.get('.studio-app-open').text()).toBe('Open an app')
    expect(page.find('.studio-app-address').exists()).toBe(false)
    await page.get('.studio-app-start').trigger('click')
    expect(page.find('.studio-app-address').exists()).toBe(true)
  })

  it('loads the app at the address typed, its app.json read fresh, then its studio entry, and edits its widgets with its kit', async () => {
    const { page, asked } = await opened()
    expect(asked.find((request) => request.path === `${ADDRESS}/app.json`)?.cache).toBe('no-store')
    expect(importEntry).toHaveBeenCalledWith(`${ADDRESS}/studio/index.js`)
    expect(page.get('.studio-app-opened').text()).toContain(`Sample (a1b2c3d4e5f6), its kit from ${ADDRESS}`)
    expect(page.get('.studio-app-open').text()).toBe('Sample')
    expect(page.find('.studio-app-address').exists()).toBe(false)
    expect(options(page, '.studio-widgets')).toEqual(['quote', 'sample'])
    expect(page.get('.studio-preview [data-widget]').attributes('data-widget')).toBe('sample')
  })

  it('remembers the address, and loads it again when the studio’s opened', async () => {
    await opened()
    const again = mount(App)
    await flushPromises()
    await openAddress(again)
    expect(again.get<HTMLInputElement>('.studio-app-address').element.value).toBe(ADDRESS)
    expect(again.find('.studio-preview [data-widget="sample"]').exists()).toBe(true)
  })

  it('still loads an app while storage is off, only not remembering it', async () => {
    const off = () => {
      throw new DOMException('The storage is off', 'SecurityError')
    }
    const reading = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(off)
    const writing = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(off)
    try {
      const { page } = await opened()
      expect(page.find('.studio-preview [data-widget="sample"]').exists()).toBe(true)
    } finally {
      reading.mockRestore()
      writing.mockRestore()
    }
  })

  it('shares the studio’s own Vue and Curlytail with the entry it loads: one copy of each on the page', async () => {
    await opened()
    const shared = (globalThis as unknown as Record<string, { load(id: string): Promise<object> }>).__curlytail
    expect(await shared.load('vue')).toBe(vue)
    expect(await shared.load('@curlytail/core')).toBe(curlytail)
  })

  it('says why, in a sentence, when the app doesn’t answer, isn’t a build’s, or is newer than the studio', async () => {
    const said = async (answer?: Answer) => {
      server({ ...HEALTHY, ...(answer && { [`${ADDRESS}/app.json`]: answer }) })
      entries.set(`${ADDRESS}/studio/index.js`, entry)
      const page = mount(App)
      await typeAddress(page)
      expect(page.find('.studio-preview').exists()).toBe(false)
      return page.get('.studio-app-problem').text()
    }
    expect(await said()).toBe(`The app at ${ADDRESS} doesn't answer: check its address, and that it's deployed.`)
    expect(await said([404, {}])).toBe(`The app at ${ADDRESS} answered 404 for its app.json: check its address.`)
    expect(await said([200, '<!doctype html>'])).toBe(`${ADDRESS}/app.json isn't an app build's manifest ({ id, version, files }).`)
    expect(await said([200, { ...appJson, format: 2 }])).toBe(
      `${ADDRESS}/app.json is format 2, newer than this studio reads (1): deploy the studio again.`,
    )
    expect(await said([200, { ...appJson, files: [] }])).toBe(
      `${ADDRESS}/app.json names no studio/index.js: build the app again with its studio entry.`,
    )
  })

  it('says why when its studio entry doesn’t load, or has no kit', async () => {
    server({ ...HEALTHY, [`${ADDRESS}/app.json`]: [200, appJson] })
    const page = mount(App)
    await typeAddress(page)
    expect(page.get('.studio-app-problem').text()).toBe(
      `${ADDRESS}/studio/index.js didn't load: Failed to fetch dynamically imported module: ${ADDRESS}/studio/index.js`,
    )
    entries.set(`${ADDRESS}/studio/index.js`, { samples: [] })
    await typeAddress(page)
    expect(page.get('.studio-app-problem').text()).toBe(`${ADDRESS}/studio/index.js has no kit: its default export is { kit, samples, widgets }.`)
  })

  it('starts from the widgets published for the app, when there are some', async () => {
    const edited = { ...sample, variants: [], root: { id: 'only', type: 'Text', props: { text: 'As published' } } }
    const files = createPublication(studioKit, [edited, quoteSample]).files
    const answers = Object.fromEntries(Object.entries(files).map(([name, text]): [string, Answer] => [`/published/sample/${name}`, [200, text]]))
    const { page } = await opened(answers)
    expect(page.get('.studio-app-opened').text()).toContain('its widgets as published at /published/sample/')
    expect(options(page, '.studio-widgets')).toEqual(['sample', 'quote'])
    expect(page.get('.studio-preview [data-widget]').text()).toBe('As published')
  })

  it('starts from its kit’s own widgets when nothing’s published for it', async () => {
    const { page } = await opened({ '/published/sample/index.json': [404, {}] })
    expect(page.get('.studio-app-opened').text()).toContain('its kit’s own widgets, as nothing is published at /published/sample/ yet')
  })

  it('draws each of the entry’s samples, picked from its list', async () => {
    const { page } = await opened()
    expect(options(page, '.studio-samples')).toEqual(['Hello from the studio', 'Trains are back'])
    await pick(page, '.studio-samples', 'Trains are back')
    expect(page.get('.studio-preview [data-widget]').attributes('data-widget')).toBe('quote')
  })
})

describe('the studio’s page', () => {
  it('says whether its server and storage answer', async () => {
    const { page } = await opened()
    expect(page.get('.studio-status').text()).toBe('The studio’s server and its storage answer.')
  })

  it('says when its storage, or its server, doesn’t', async () => {
    server({ '/api/health': [200, { ok: true, storage: false }] })
    const withoutStorage = mount(App)
    await flushPromises()
    expect(withoutStorage.get('.studio-status').text()).toContain('its storage doesn’t')
    server({})
    const withoutServer = mount(App)
    await flushPromises()
    expect(withoutServer.get('.studio-status').text()).toContain('doesn’t answer')
  })

  it('publishes the library to the app’s id, a file per widget named by its hash and the index last, and says where the app reads it', async () => {
    const { page, asked } = await opened({ '/api/published/*': [201, {}] })
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const paths = published(asked).map((request) => request.path)
    expect(paths).toEqual([
      expect.stringMatching(/^\/api\/published\/sample\/widgets\/quote\.[a-z0-9]+\.json$/),
      expect.stringMatching(/^\/api\/published\/sample\/widgets\/sample\.[a-z0-9]+\.json$/),
      '/api/published/sample/index.json',
    ])
    const index = JSON.parse(published(asked)[2].body!)
    expect(index.widgets.map((entry: { id: string; file: string }) => [entry.id, `/api/published/sample/${entry.file}`])).toEqual([
      ['quote', paths[0]],
      ['sample', paths[1]],
    ])
    expect(JSON.parse(published(asked)[1].body!)).toEqual(sample)
    expect(page.get('.studio-published').text()).toContain('the app reads /published/sample/index.json')
  })

  it('says when publishing didn’t work, and writes no index', async () => {
    const { page, asked } = await opened({ '/api/published/*': [503, {}] })
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    expect(page.get('.studio-published').text()).toBe('Not published: the server answered 503.')
    expect(published(asked)).toHaveLength(1)
  })
})

describe('the studio’s preview', () => {
  it('draws the sample widget with @curlytail/core, every node of it, its title read by the studio kit’s story source from the sample’s data', async () => {
    const { page } = await opened()
    expect(page.find('.studio-preview [data-widget="sample"]').exists()).toBe(true)
    expect(page.findAll('.studio-preview [data-node-id]')).toHaveLength(9)
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })
})

describe('the studio’s panels', () => {
  const heads = (page: ReturnType<typeof mount>, side: string) =>
    page.findAll(`[data-dock-side="${side}"] .dock-group-title`).map((title) => title.text())

  it('docks the data at the start and the props, problems and JSON at the end, each under a head naming it', async () => {
    const { page } = await opened()
    expect(heads(page, 'start')).toEqual(['Data'])
    expect(heads(page, 'end')).toEqual(['Props', 'Problems', 'JSON'])
  })

  it('closes a panel from its head, and opens it again from its button in the bar', async () => {
    const { page } = await opened()
    await page.get('[aria-label="Close Data"]').trigger('click')
    expect(heads(page, 'start')).toEqual([])
    await page.get('[aria-label="Panels"] [aria-label="Data"]').trigger('click')
    expect(heads(page, 'start')).toEqual(['Data'])
  })

  it('on a phone, docks none at the sides, and opens one at a time in a sheet from its button', async () => {
    vi.stubGlobal('innerWidth', 390)
    const { page } = await opened()
    expect(page.find('[data-dock-side]').exists()).toBe(false)
    await page.get('[aria-label="Panels"] [aria-label="Problems"]').trigger('click')
    expect(page.get('.dock-sheet-panel').text()).toContain('No problems: it draws as written.')
  })
})

describe('the studio’s editing', () => {
  const title = (page: ReturnType<typeof mount>) => page.get('.studio-preview [data-node-id="title"]')

  it('picks the block clicked in the preview by its data-node-id, rather than running its action', async () => {
    const { page } = await opened()
    await page.get('.studio-preview [data-node-id="follow"]').trigger('click')
    expect(page.get('.props-panel-title').text()).toBe('Button · follow')
    expect(page.get('.studio-preview [data-node-id="follow"]').attributes('aria-pressed')).toBe('false')
  })

  it('redraws a picked Text as its prop is changed, and undoes and redoes the change', async () => {
    const { page } = await opened()
    await title(page).trigger('click')
    await page.get('[data-prop="variant"]').getComponent({ name: 'BaseSelect' }).setValue('caption')
    expect(title(page).classes()).toContain('is-caption')
    expect(JSON.parse(((await jsonBox(page, 'json-panel-text')).props() as { modelValue: string }).modelValue).root.children[2].props.variant).toBe(
      'caption',
    )
    await page.get('.studio-undo').trigger('click')
    expect(title(page).classes()).toContain('is-title')
    await page.get('.studio-redo').trigger('click')
    expect(title(page).classes()).toContain('is-caption')
  })

  it('opens the widget whose block is clicked, the quote when the data draws it', async () => {
    const { page } = await opened()
    await typeJson(page, 'studio-json-data', JSON.stringify({ type: 'quote', title: 'Trains are back', by: 'A made-up reader' }))
    await page.get('.studio-preview [data-node-id="quote"]').trigger('click')
    expect(page.get('.studio-widgets').text()).toBe('quote')
    expect(page.get('.props-panel-title').text()).toBe('Text · quote')
  })

  it('publishes a widget as it’s been edited', async () => {
    const { page, asked } = await opened({ '/api/published/*': [201, {}] })
    await title(page).trigger('click')
    await page.get('[data-prop="variant"]').getComponent({ name: 'BaseSelect' }).setValue('caption')
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const widget = published(asked).find((request) => request.path.includes('/widgets/sample.'))!
    expect(JSON.parse(widget.body!).root.children[2].props.variant).toBe('caption')
  })
})

describe('the studio’s JSON', () => {
  it('redraws the preview as its definition is edited', async () => {
    const { page } = await opened()
    const edited = { ...sample, variants: [], root: { id: 'only', type: 'Text', props: { text: 'Edited by hand' } } }
    await typeJson(page, 'json-panel-text', JSON.stringify(edited))
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Edited by hand')
  })

  it('redraws a bound prop as the data its kit’s sources read is edited', async () => {
    const { page } = await opened()
    await typeJson(page, 'studio-json-data', JSON.stringify({ title: 'A new title' }))
    expect(page.get('.studio-preview h3').text()).toBe('A new title')
  })

  it('says what’s wrong with JSON that isn’t, and keeps drawing the last that was', async () => {
    const { page } = await opened()
    await typeJson(page, 'json-panel-text', '{ "id": ')
    expect(page.get('.json-panel-error').text()).toContain('JSON')
    expect(page.get('.json-panel-state').text()).toBe('Not applied')
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })

  it('publishes the definition as it’s been edited', async () => {
    const { page, asked } = await opened({ '/api/published/*': [201, {}] })
    const edited = { ...sample, id: 'edited' }
    await typeJson(page, 'json-panel-text', JSON.stringify(edited))
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const widget = published(asked).find((request) => request.path.includes('/widgets/edited.'))!
    expect(JSON.parse(widget.body!)).toEqual(edited)
  })
})

describe('the studio’s problems', () => {
  const edit = async (page: ReturnType<typeof mount>, root: unknown) =>
    typeJson(page, 'json-panel-text', JSON.stringify({ ...sample, variants: [], root }))
  const listed = (page: ReturnType<typeof mount>) => page.findAll('.studio-problem').map((problem) => problem.text())

  it('says the sample has none', async () => {
    const { page } = await opened()
    expect(page.get('.studio-problems-none').text()).toBe('No problems: it draws as written.')
  })

  it('lists an unknown block and an id used twice as errors at their nodes, and keeps drawing the last definition without errors', async () => {
    const { page } = await opened()
    await edit(page, {
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'card', type: 'Text' },
        { id: 'odd', type: 'Hologram' },
      ],
    })
    expect(listed(page)).toEqual(['Error at “card”: Duplicate node id "card"', 'Error at “odd”: Unknown block "Hologram"'])
    expect(page.find('.studio-problems-kept').exists()).toBe(true)
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })

  it('lists a warning, and draws what has only warnings', async () => {
    const { page } = await opened()
    await edit(page, { id: 'only', type: 'Text', props: { text: 'Still drawn', colour: 'red' } })
    expect(listed(page)).toEqual(['Warning at “only”: Text has no prop "colour"'])
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Still drawn')
  })

  it('names the variant a problem is in', async () => {
    const { page } = await opened()
    const edited = { ...sample, variants: [{ id: 'narrow', overrides: { title: { bind: { text: 'story.headline' } } } }] }
    await typeJson(page, 'json-panel-text', JSON.stringify(edited))
    expect(listed(page)).toEqual(['Error at “title” in the “narrow” variant: "story.headline" isn\'t in scope'])
  })
})

describe('the studio’s conditions', () => {
  it('draws the quote widget for a quote, says which widget drew the data, and the sample again for anything else', async () => {
    const { page } = await opened()
    const drawnBy = () => page.get('.studio-preview [data-widget]').attributes('data-widget')
    expect([drawnBy(), page.get('.studio-preview-picked').text()]).toEqual(['sample', 'Drawn by “sample”'])
    await typeJson(page, 'studio-json-data', JSON.stringify({ type: 'quote', title: 'Trains are back', by: 'A made-up reader' }))
    expect([drawnBy(), page.get('.studio-preview-picked').text()]).toEqual(['quote', 'Drawn by “quote”'])
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Trains are backA made-up reader')
    await typeJson(page, 'studio-json-data', JSON.stringify(sampleStory))
    expect(drawnBy()).toBe('sample')
  })

  it('draws no widget, and says so, when the edited definition’s match doesn’t hold either', async () => {
    const { page } = await opened()
    const edited = { ...sample, match: [{ path: 'type', op: 'equals', value: 'video' }] }
    await typeJson(page, 'json-panel-text', JSON.stringify(edited))
    expect(page.find('.studio-preview [data-widget]').exists()).toBe(false)
    expect(page.get('.studio-preview-picked').text()).toBe('No widget’s match holds for this data')
  })
})

/** A ResizeObserver that measures a widget as its preview frame is wide (260px narrow, else 640px), again on `resize()`. */
function measureByFrame() {
  const observers = new Set<{ measure(): void }>()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      target?: Element
      constructor(private report: (entries: { contentRect: { width: number } }[]) => void) {}
      measure() {
        const narrow = this.target?.closest('.studio-preview-frame-narrow')
        this.report([{ contentRect: { width: narrow ? 260 : 640 } }])
      }
      observe(target: Element) {
        this.target = target
        observers.add(this)
        this.measure()
      }
      disconnect() {
        observers.delete(this)
      }
    },
  )
  return () => observers.forEach((observer) => observer.measure())
}

describe('the studio’s variants', () => {
  it('draws the sample’s narrow variant, without its photo and summary and with one related story, while the preview is narrow, and says so', async () => {
    const resize = measureByFrame()
    const { page } = await opened()
    await nextTick()
    const shown = (id: string) => page.find(`.studio-preview [data-node-id="${id}"]`).exists()
    expect([shown('photo'), shown('summary'), page.get('.studio-preview-picked').text()]).toEqual([true, true, 'Drawn by “sample”'])
    await choice(page, 'Preview width', 'Narrow').trigger('click')
    resize()
    await nextTick()
    expect([shown('photo'), shown('summary'), shown('title')]).toEqual([false, false, true])
    expect(page.findAll('.studio-preview [data-node-id="related-story"]')).toHaveLength(1)
    expect(page.get('.studio-preview [data-node-id="more"]').text()).toBe('Read it')
    expect(page.get('.studio-preview-picked').text()).toBe('Drawn by “sample”, as its “narrow” variant')
    await choice(page, 'Preview width', 'Full').trigger('click')
    resize()
    await nextTick()
    expect(shown('photo')).toBe(true)
  })
})

describe('the studio’s themes', () => {
  const root = (page: ReturnType<typeof mount>) => page.get('.studio-preview .w-root')
  const accent = (page: ReturnType<typeof mount>) => (root(page).element as HTMLElement).style.getPropertyValue('--w-accent')

  it('draws the preview light in the studio’s theme, its accent the studio’s own', async () => {
    const { page } = await opened()
    expect([root(page).attributes('data-scheme'), root(page).attributes('data-theme'), accent(page)]).toEqual(['light', 'studio', '#0f766e'])
    expect(choice(page, 'Preview scheme', 'Light').attributes('aria-pressed')).toBe('true')
  })

  it('draws it dark in the studio theme’s partner while Dark is pressed, and light again after Light', async () => {
    const { page } = await opened()
    await choice(page, 'Preview scheme', 'Dark').trigger('click')
    expect([root(page).attributes('data-scheme'), root(page).attributes('data-theme'), accent(page)]).toEqual(['dark', 'studio-night', '#2dd4bf'])
    expect((root(page).element as HTMLElement).style.getPropertyValue('color-scheme')).toBe('dark')
    await choice(page, 'Preview scheme', 'Light').trigger('click')
    expect(root(page).attributes('data-theme')).toBe('studio')
  })
})
