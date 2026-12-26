import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { LibraryError, Widget, createKit, createLibraryLoader } from '@curlytail/core'
import type { Definition, Publication } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { servedFiles, withoutBundle } from '../fixtures'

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
const chip: Definition = { version: 2, kind: 'component', id: 'chip', root: { id: 'label', type: 'Text' } }
// What a loader reads as one bundle at most, as the docs say: 50 kB of JSON.
const BUNDLED_AT_MOST = 50_000
const long = widget('long', 'long', { root: { id: 'words', type: 'Text', props: { text: 'x'.repeat(BUNDLED_AT_MOST) } } })

const INDEX_URL = 'https://cdn.example.com/lib/index.json'

const loaderOf = (files: Publication['files']) => {
  const server = servedFiles(files)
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

  it('warms the widgets some items need once the page is idle, each once, and none an item matches no widget of', async () => {
    const { library, asked } = loaderOf(withoutBundle(createPublication(kit, [card, offer, long])).files)
    await library.warm([{ kind: 'product' }, { kind: 'product' }, { kind: 'offer' }, { kind: 'unknown' }])
    expect(library.definitions.value.map((definition) => definition.id)).toEqual(['card', 'offer'])
    expect(asked.filter((file) => file !== 'index.json')).toHaveLength(2)
  })

  it('warms every widget the index lists when given no items', async () => {
    const { library } = loaderOf(withoutBundle(createPublication(kit, [card, offer])).files)
    await library.warm()
    expect(library.definitions.value.map((definition) => definition.id)).toEqual(['card', 'offer'])
  })

  it('picks a widget for some data from the index’s match alone', async () => {
    const { library, asked } = loaderOf(createPublication(kit, [card, offer]).files)
    await library.ready
    expect([library.pick({ kind: 'offer' }), library.pick({ kind: 'video' })]).toEqual(['offer', undefined])
    expect(asked).toEqual(['index.json'])
  })

  it('never picks a component for an item, though it has no match and comes first', async () => {
    const { library } = loaderOf(createPublication(kit, [chip, offer]).files)
    await library.ready
    expect(library.pick({ kind: 'offer' })).toBe('offer')
    expect(await library.loadFor({ kind: 'offer' })).toEqual(offer)
    expect(library.pick({ kind: 'video' })).toBeUndefined()
  })

  it('loads the components a widget is built from with it, and theirs, before saying it’s loaded', async () => {
    const frame: Definition = {
      version: 2,
      kind: 'component',
      id: 'frame',
      root: { id: 'box', type: 'Box', children: [{ id: 'tag', type: 'chip' }] },
    }
    const framed = widget('framed', 'framed', { root: { id: 'use', type: 'frame' } })
    const { library } = loaderOf(withoutBundle(createPublication(kit, [chip, frame, framed, card])).files)
    expect(await library.load('framed')).toEqual(framed)
    expect(library.definitions.value.map((definition) => definition.id).sort()).toEqual(['chip', 'frame', 'framed'])
  })

  it('fetches only the widget file the data matches, once for two items matching it', async () => {
    const { index, files } = withoutBundle(createPublication(kit, [card, offer]))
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
    expect(library.skipped.value).toEqual([{ id: 'broken', problems: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
    const drawn = mount(Widget, { props: { kit, definitions: library.definitions.value, data: { kind: 'broken', title: 'Gone' } } })
    expect(drawn.find('[data-widget]').exists()).toBe(false)
  })

  it('no longer says a widget is skipped once a refresh brings it fixed', async () => {
    const served = { ...createPublication(kit, [card, broken]).files }
    const { library } = loaderOf(served)
    expect(await library.load('broken')).toBeUndefined()
    expect(library.skipped.value.map((widget) => widget.id)).toEqual(['broken'])
    const fixed = { ...broken, root: card.root }
    Object.assign(served, createPublication(kit, [card, fixed]).files)
    expect(await library.refresh()).toBe(true)
    expect(await library.load('broken')).toEqual(fixed)
    expect(library.skipped.value).toEqual([])
  })

  it('loads a widget with only warnings, as it draws', async () => {
    const leftover = { ...card, root: { ...card.root, props: { renamedSince: 'end' } } }
    const { library } = loaderOf(createPublication(kit, [leftover]).files)
    expect(await library.load('card')).toEqual(leftover)
    expect(library.skipped.value).toEqual([])
  })

  it('skips a file that isn’t a widget under an index checked against this very kit, as no check ran on it', async () => {
    const { index, files } = withoutBundle(createPublication(kit, [card]))
    expect(index.checked).toBeDefined()
    const { library } = loaderOf({ ...files, [index.widgets[0].file]: 'null' })
    expect(await library.loadFor({ kind: 'product' })).toBeUndefined()
    expect(library.skipped.value).toEqual([{ id: 'card', problems: [{ message: 'A widget is an object: { "version", "id", "root" }' }] }])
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
    const { index, files } = withoutBundle(createPublication(kit, [card]))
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

  it('draws an item with the widget the index picks, though a broader one later in it is loaded first', async () => {
    const quick = widget('quick', 'product', { match: [...card.match!, { path: 'tags', op: 'includes', value: 'quick' }] })
    const { library } = loaderOf(withoutBundle(createPublication(kit, [quick, card])).files)
    await library.loadFor({ kind: 'product' })
    const data = { kind: 'product', tags: ['quick'], title: 'Ten-minute soup' }
    const drawn = mount(defineComponent({ setup: () => () => h(Widget, { kit: library.kit.value, definitions: library.definitions.value, data }) }))
    await flushPromises()
    expect(drawn.get('[data-widget]').attributes('data-widget')).toBe('quick')
  })
})

describe('a library’s bundle', () => {
  it('loads a small library in one request, every widget from its bundle', async () => {
    const { index, files } = createPublication(kit, [card, offer])
    const { library, asked } = loaderOf(files)
    expect(await Promise.all([library.load('card'), library.load('offer')])).toEqual([card, offer])
    expect(asked).toEqual(['index.json', index.bundle!.file])
  })

  it('fetches only the widget files asked for in a library too large for one', async () => {
    const { index, files } = createPublication(kit, [card, offer, long])
    expect(index.bundle!.bytes).toBeGreaterThan(BUNDLED_AT_MOST)
    const { library, asked } = loaderOf(files)
    expect(await library.load('card')).toEqual(card)
    expect(asked).toEqual(['index.json', index.widgets[0].file])
  })

  it('checks each widget from it as one from its own file, skipping one that fails and saying why', async () => {
    const { index, files } = createPublication(kit, [card, broken])
    expect(index.checked).toBeUndefined()
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const { library, asked } = loaderOf(files)
    expect(await Promise.all([library.load('card'), library.load('broken')])).toEqual([card, undefined])
    expect(warned.mock.calls).toEqual([[expect.stringContaining(`${INDEX_URL} wasn't checked with this kit`)]])
    warned.mockRestore()
    expect(library.skipped.value).toEqual([{ id: 'broken', problems: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
    expect(asked).toEqual(['index.json', index.bundle!.file])
  })

  it('takes an index checked against a kit with the same blocks added in another order as checked', async () => {
    const { files } = createPublication(kit, [card])
    const reordered = { ...kit, blocks: Object.fromEntries(Object.entries(kit.blocks).reverse()) }
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const library = createLibraryLoader(reordered, INDEX_URL, { fetch: servedFiles(files).fetch })
    expect(await library.load('card')).toEqual(card)
    expect(warned).not.toHaveBeenCalled()
    warned.mockRestore()
  })

  it('skips a widget in it that isn’t one under an index checked against this very kit, as no check ran on it', async () => {
    const { index, files } = createPublication(kit, [card])
    expect(index.checked).toBeDefined()
    const tampered = { ...JSON.parse(files[index.bundle!.file]), [index.widgets[0].file]: null }
    const { library } = loaderOf({ ...files, [index.bundle!.file]: JSON.stringify(tampered) })
    expect(await library.load('card')).toBeUndefined()
    expect(library.skipped.value).toEqual([{ id: 'card', problems: [{ message: 'A widget is an object: { "version", "id", "root" }' }] }])
  })

  it('is never fetched again on a refresh, which fetches only the widgets whose files changed', async () => {
    const before = createPublication(kit, [card, offer])
    const served = { ...before.files }
    const { library, asked } = loaderOf(served)
    await Promise.all([library.load('card'), library.load('offer')])
    const renamed = { ...offer, name: 'Two for one' }
    const after = createPublication(kit, [card, renamed])
    Object.assign(served, after.files)
    expect(await library.refresh()).toBe(true)
    expect(asked).toEqual(['index.json', before.index.bundle!.file, 'index.json', after.index.widgets[1].file])
    expect(library.definitions.value).toEqual([card, renamed])
  })

  it('leaves each widget to its own file when it can’t be read', async () => {
    const { index, files } = createPublication(kit, [card, offer])
    const { [index.bundle!.file]: _missing, ...served } = files
    const { library, asked } = loaderOf(served)
    expect(await Promise.all([library.load('card'), library.load('offer')])).toEqual([card, offer])
    expect(asked).toEqual(['index.json', index.bundle!.file, index.widgets[0].file, index.widgets[1].file])
  })
})
