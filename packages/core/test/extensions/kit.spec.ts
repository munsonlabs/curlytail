import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import type { Definition, Kit, Publication } from '@curlytail/core'
import { createPublication, showExtensionStyles, withExtensions, withModules } from '@curlytail/core/editing'

const Chart = defineComponent({ props: { title: { type: String, default: '' } }, setup: (props) => () => h('figure', props.title) })
const chartBlock = { type: 'AcmeChart', container: false, props: { title: { type: 'string' as const, default: '' } }, component: Chart }
const CHART = 'https://blocks.example.com/chart/'
const GONE = 'https://blocks.example.com/gone/'
const kit = createKit({ id: 'news' })
const chartCard: Definition = { version: 2, id: 'chart-card', root: { id: 'chart', type: 'AcmeChart', props: { title: 'Turnout' } } }

const modules: Record<string, unknown> = { [CHART]: { default: { blocks: [chartBlock] } } }
const load = vi.fn(async (url: string) => {
  if (!modules[url]) throw new Error('It answered 404')
  return modules[url]
})

afterEach(() => vi.restoreAllMocks())

const failureOf = async (module: unknown, onto: Kit = kit) => (await withExtensions(onto, [CHART], { load: async () => module })).failed[0]?.problem

describe('adding extensions to a kit', () => {
  it("joins each one's blocks to the kit, so a widget using them draws", async () => {
    const { kit: extended, added, failed } = await withExtensions(kit, [CHART], { load })
    expect([added, failed]).toEqual([[{ url: CHART, blocks: ['AcmeChart'] }], []])
    expect(kit.blocks.AcmeChart).toBeUndefined()
    expect(
      mount(Widget, { props: { kit: extended, definition: chartCard } })
        .find('figure')
        .text(),
    ).toBe('Turnout')
  })

  it('leaves out one that fails to load, saying why, and the rest still join', async () => {
    const result = await withExtensions(kit, [GONE, CHART], { load })
    expect(result.failed).toEqual([{ url: GONE, problem: 'It answered 404' }])
    expect(result.added.map((each) => each.url)).toEqual([CHART])
  })

  it('adds a dev server’s module as it is, after what else is added, one that fails left out with why', async () => {
    const DEV = 'http://localhost:5211/src/index.ts'
    const loaded = vi.fn(async (url: string) => (url === DEV ? { blocks: [chartBlock] } : Promise.reject(new Error('It answered 404'))))
    const { kit: extended, added, failed } = await withModules(kit, [DEV, 'http://localhost:5211/gone.ts'], loaded)
    expect([added, failed]).toEqual([[{ url: DEV, blocks: ['AcmeChart'] }], [{ url: 'http://localhost:5211/gone.ts', problem: 'It answered 404' }]])
    expect(extended.blocks.AcmeChart?.component).toBe(Chart)
  })

  it('turns off the stylesheets of every extension but those named, as a studio opens another library', () => {
    const links = [CHART, GONE].map((folder) => {
      const link = document.createElement('link')
      link.setAttribute('data-curlytail-extension', folder)
      document.head.append(link)
      return link
    })
    showExtensionStyles([CHART])
    expect(links.map((link) => link.disabled)).toEqual([false, true])
    showExtensionStyles([])
    expect(links.map((link) => link.disabled)).toEqual([true, true])
    links.forEach((link) => link.remove())
  })

  it("loads a kept copy from the library's own folder", async () => {
    const kept = vi.fn(async () => modules[CHART])
    await withExtensions(kit, ['extensions/chart.4f2a91c0d3ab/'], { load: kept, base: 'https://studio.example.com/published/news/index.json' })
    expect(kept).toHaveBeenCalledWith('https://studio.example.com/published/news/extensions/chart.4f2a91c0d3ab/')
  })

  it('refuses a block the kit has already, or that isn’t one, in a sentence', async () => {
    const withChart = (await withExtensions(kit, [CHART], { load })).kit
    expect(await failureOf(modules[CHART], withChart)).toBe(
      "The kit has a block called AcmeChart already: an extension's blocks are named for their maker, like AcmeChart",
    )
    expect(await failureOf({ blocks: [{ ...chartBlock, type: 'Stack' }] })).toMatch(/The kit has a block called Stack already/)
    expect(await failureOf({ blocks: [chartBlock, chartBlock] })).toMatch(/The kit has a block called AcmeChart already/)
    expect(await failureOf({})).toBe('It adds no blocks: export { blocks }')
    expect(await failureOf({ blocks: [{ type: 'Bare', props: {} }] })).toBe('Block "Bare" needs a component')
    expect(await failureOf({ blocks: [{ ...chartBlock, type: 'acme-chart' }] })).toMatch(/^A block needs a type/)
    expect(await failureOf({ blocks: [{ ...chartBlock, tokens: [{ name: 'accent', default: 'red' }] }] })).toBe(
      '"accent" is a built-in token: set it in a theme',
    )
  })

  it('wraps a web component’s block as a component, its props set on the element, a list as a property', async () => {
    customElements.define('acme-bars', class extends HTMLElement {})
    const bars = { type: 'AcmeBars', element: 'acme-bars', container: false, props: { values: { type: 'string', default: '' } } }
    const { kit: extended } = await withExtensions(kit, [CHART], { load: async () => ({ blocks: [bars] }) })
    const definition = { version: 2, id: 'bars', root: { id: 'bars', type: 'AcmeBars', props: { values: [1, 2, 3] } } }
    const drawn = mount(Widget, { props: { kit: extended, definition } }).find('acme-bars').element as HTMLElement & { values?: unknown }
    expect([drawn.values, drawn.style.display]).toEqual([[1, 2, 3], 'block'])
    expect(await failureOf({ blocks: [{ ...bars, element: 'acme-gone' }] })).toBe("It doesn't define <acme-gone>, which AcmeBars draws")
    expect(await failureOf({ blocks: [{ ...bars, element: 'nodash' }] })).toBe("AcmeBars's element is a custom element's tag: lowercase, with a dash")
  })

  it('reads a folder’s extension.json first, and says so when it has none', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 404 }))
    expect((await withExtensions(kit, [CHART])).failed).toEqual([{ url: CHART, problem: 'It has no extension.json (404)' }])
    expect(fetch).toHaveBeenCalledWith(new URL('https://blocks.example.com/chart/extension.json'))
    fetch.mockResolvedValueOnce(new Response('{"entry":"../x.js"}'))
    expect((await withExtensions(kit, [CHART])).failed[0]?.problem).toBe('Its extension.json names no module')
  })
})

describe('a library with extensions', () => {
  const serve = (files: Publication['files']) =>
    vi.fn(async (url: URL) => {
      const text = files[url.pathname.replace(/^\/lib\//, '')]
      return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text!) }
    })

  it('names them in its index, and draws a widget using one only once it is in', async () => {
    const withChart = (await withExtensions(kit, [CHART], { load })).kit
    const { index, files } = createPublication(withChart, [chartCard], { extensions: [CHART, 'ftp://x.example.com/'] })
    expect(index.extensions).toEqual([CHART])
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch: serve(files), loadExtension: load })
    expect(await library.load('chart-card')).toEqual(chartCard)
    expect(library.kit.value.blocks.AcmeChart?.component).toBe(Chart)
    expect(library.failed.value).toEqual([])
  })

  it('skips the widgets using one that fails, saying why it failed, and draws the rest', async () => {
    const withChart = (await withExtensions(kit, [CHART], { load })).kit
    const note: Definition = { version: 2, id: 'note', root: { id: 'words', type: 'Text', props: { text: 'Hi' } } }
    const { files } = createPublication(withChart, [chartCard, note], { extensions: [CHART] })
    const blocked = async () => Promise.reject(new Error('Blocked by the page'))
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch: serve(files), loadExtension: blocked })
    expect(await library.load('chart-card')).toBeUndefined()
    expect(await library.load('note')).toEqual(note)
    expect(library.failed.value).toEqual([{ url: CHART, problem: 'Blocked by the page' }])
    expect(library.skipped.value).toEqual([{ id: 'chart-card', issues: [{ nodeId: 'chart', message: 'Unknown block "AcmeChart"' }] }])
  })
})
