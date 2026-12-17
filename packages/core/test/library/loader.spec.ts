import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { LibraryError, Widget, createKit, createLibraryLoader } from '@curlytail/core'
import type { Definition, Publication } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'

const kit = createKit({
  id: 'shop',
  sources: [{ id: 'product', fields: { title: { type: 'string' } }, setup: ({ data }) => data.value }],
})

const widget = (id: string, kind: string, more: Partial<Definition> = {}): Definition => ({
  version: 2,
  id,
  match: [{ path: 'kind', op: 'equals', value: kind }],
  root: { id: 'title', type: 'Text', bind: { text: 'product.title' } },
  ...more,
})
const card = widget('card', 'product')
const offer = widget('offer', 'offer')
const broken = widget('broken', 'broken', { root: { id: 'x', type: 'Hologram' } })

const INDEX_URL = 'https://cdn.example.com/lib/index.json'

/** A made-up server holding a publication's files, saying what it was asked for. */
function serve(files: Publication['files']) {
  const asked: string[] = []
  const fetch = vi.fn(async (url: URL) => {
    const name = url.pathname.replace(/^\/lib\//, '')
    asked.push(name)
    const text = files[name]
    return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text) }
  })
  return { fetch, asked }
}

const loaderOf = (files: Publication['files']) => {
  const server = serve(files)
  return { ...server, library: createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch }) }
}

describe('createLibraryLoader', () => {
  it('reads the index, and no widget until one is asked for', async () => {
    const { library, asked } = loaderOf(createPublication(kit, [card, offer]).files)
    await library.ready
    expect(library.index.value?.widgets.map((entry) => entry.id)).toEqual(['card', 'offer'])
    expect(library.definitions.value).toEqual([])
    expect(asked).toEqual(['index.json'])
  })

  it('picks a widget for some data from the index’s match alone', async () => {
    const { library, asked } = loaderOf(createPublication(kit, [card, offer]).files)
    await library.ready
    expect([library.pick({ kind: 'offer' }), library.pick({ kind: 'video' })]).toEqual(['offer', undefined])
    expect(asked).toEqual(['index.json'])
  })

  it('fetches only the widget file the data matches, once for two items matching it', async () => {
    const { index, files } = createPublication(kit, [card, offer])
    const { library, asked } = loaderOf(files)
    const [first, second] = await Promise.all([library.loadFor({ kind: 'product' }), library.loadFor({ kind: 'product' })])
    expect([first, second]).toEqual([card, card])
    expect(asked).toEqual(['index.json', index.widgets[0].file])
    expect(library.definitions.value).toEqual([card])
    expect(await library.loadFor({ kind: 'video' })).toBeUndefined()
  })

  it('draws with no further request when the index carries each entry’s definition', async () => {
    const { index, files } = createPublication(kit, [card, offer])
    const carried = { ...index, widgets: index.widgets.map((entry) => ({ ...entry, definition: JSON.parse(files[entry.file]) })) }
    const { library, asked } = loaderOf({ 'index.json': JSON.stringify(carried) })
    expect(await library.load('offer')).toEqual(offer)
    expect(asked).toEqual(['index.json'])
  })

  it('skips a widget that fails validation, saying why, and draws nothing for its item', async () => {
    const { library } = loaderOf(createPublication(kit, [card, broken]).files)
    expect(await library.loadFor({ kind: 'broken' })).toBeUndefined()
    expect(library.skipped.value).toEqual([{ id: 'broken', issues: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
    const drawn = mount(Widget, { props: { kit, definitions: library.definitions.value, data: { kind: 'broken', title: 'Gone' } } })
    expect(drawn.find('[data-widget]').exists()).toBe(false)
  })

  it('skips a file that isn’t a widget under an index checked against this very kit, as no check ran on it', async () => {
    const { index, files } = createPublication(kit, [card])
    expect(index.checked).toBeDefined()
    const { library } = loaderOf({ ...files, [index.widgets[0].file]: 'null' })
    expect(await library.loadFor({ kind: 'product' })).toBeUndefined()
    expect(library.skipped.value).toEqual([{ id: 'card', issues: [{ message: 'A widget is an object: { "version", "id", "root" }' }] }])
  })

  it('refuses an index whose entries aren’t each { id, file, match }, and matches nothing by a match that isn’t a list', async () => {
    const { index, files } = createPublication(kit, [card])
    const odd = { ...index, widgets: [{ ...index.widgets[0], match: 'kind' }] }
    await expect(loaderOf({ ...files, 'index.json': JSON.stringify(odd) }).library.ready).rejects.toThrow(
      'A library index lists each widget as { id, file, match }',
    )
    const drawn = mount(Widget, { props: { kit, definitions: [{ ...card, match: 'kind' as never }], data: { kind: 'product', title: 'Kept' } } })
    expect(drawn.find('[data-widget]').exists()).toBe(false)
  })

  it('asks again for a widget whose file didn’t load', async () => {
    const { index, files } = createPublication(kit, [card])
    const { [index.widgets[0].file]: cardFile, ...withoutCard } = files
    const served = { ...withoutCard }
    const { library } = loaderOf(served)
    await expect(library.load('card')).rejects.toThrow(`/lib/${index.widgets[0].file} answered 404`)
    Object.assign(served, { [index.widgets[0].file]: cardFile })
    expect(await library.load('card')).toEqual(card)
  })

  it('says why in error when the index can’t be read, or isn’t one this Curlytail reads', async () => {
    const missing = loaderOf({}).library
    await expect(missing.ready).rejects.toThrow(LibraryError)
    expect(missing.error.value?.message).toBe('/lib/index.json answered 404')
    const { index, files } = createPublication(kit, [card])
    const newer = loaderOf({ ...files, 'index.json': JSON.stringify({ ...index, version: 99 }) }).library
    await expect(newer.ready).rejects.toThrow('newer than this version of Curlytail')
    expect(newer.index.value).toBeUndefined()
    const other = loaderOf({ 'index.json': '{"widgets":[]}' }).library
    await expect(other.ready).rejects.toThrow('Not a library index')
  })

  it('gives the kit with the library’s vars over its themes, and the kit’s own themes with none', async () => {
    const themed = loaderOf(createPublication(kit, [card], { vars: { accent: '#0a7' } }).files).library
    await themed.ready
    expect(themed.vars.value).toEqual({ accent: '#0a7' })
    expect(themed.kit.value.themes[0].values['--w-accent']).toBe('#0a7')
    const plain = loaderOf(createPublication(kit, [card]).files).library
    await plain.ready
    expect(plain.kit.value.themes).toBe(kit.themes)
  })

  it('gives the kit with the library’s icon set, and the kit’s own with none', async () => {
    const icons = { base: 'lucide', custom: { star: '<svg/>' } }
    const iconed = loaderOf(createPublication(kit, [card], { icons }).files).library
    await iconed.ready
    expect(iconed.kit.value.icons).toEqual(icons)
    const plain = loaderOf(createPublication(kit, [card]).files).library
    await plain.ready
    expect(plain.kit.value.icons).toBe(kit.icons)
  })

  it('draws an item with the widget it loaded for it', async () => {
    const { library } = loaderOf(createPublication(kit, [card, offer]).files)
    await library.loadFor({ kind: 'offer' })
    const drawn = mount(Widget, {
      props: { kit: library.kit.value, definitions: library.definitions.value, data: { kind: 'offer', title: 'Two for one' } },
    })
    expect([drawn.get('[data-widget]').attributes('data-widget'), drawn.text()]).toEqual(['offer', 'Two for one'])
  })
})
