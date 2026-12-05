import { describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { createKit, createLibraryLoader, LibraryError } from '@curlytail/core'
import { createLibrary, createPublication, loadLibrary } from '@curlytail/core/editing'

const kit = createKit({
  id: 'stories',
  sources: [{ id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => ({ title: computed(() => data.value.title) }) }],
})

const widget = (id, type, more = {}) => ({
  version: 2,
  id,
  match: [{ path: 'type', op: 'equals', value: type }],
  root: { id: 'title', type: 'Text', bind: { text: 'story.title' } },
  ...more,
})
const card = widget('card', 'article')
const quote = widget('quote', 'quote')
const broken = widget('broken', 'video', { root: { id: 'x', type: 'Hologram' } })

describe('milestone 10: a library', () => {
  it('is every widget for one kit, in order, saying which kit and when', () => {
    expect(createLibrary(kit, [card, quote], { publishedAt: new Date('2026-01-02T03:04:05Z'), vars: { accent: 'teal' } })).toEqual({
      format: 'blocks-library',
      version: 1,
      kit: 'stories',
      publishedAt: '2026-01-02T03:04:05.000Z',
      vars: { accent: 'teal' },
      widgets: [card, quote],
    })
  })

  it('loads the widgets that draw with the kit, and skips the rest with why', () => {
    const { widgets, skipped, vars } = loadLibrary(kit, createLibrary(kit, [card, broken, quote]))
    expect(widgets.map((w) => w.id)).toEqual(['card', 'quote'])
    expect(skipped).toEqual([{ id: 'broken', issues: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
    expect(vars).toEqual({})
  })

  it('takes its JSON as text, or a list of definitions, and throws a LibraryError only for what is no library at all', () => {
    expect(loadLibrary(kit, JSON.stringify(createLibrary(kit, [card]))).widgets).toHaveLength(1)
    expect(loadLibrary(kit, [card, card]).skipped[0].issues[0].message).toContain('ids are unique in a library')
    expect(() => loadLibrary(kit, '{ nope')).toThrow(LibraryError)
    expect(() => loadLibrary(kit, { widgets: 'none' })).toThrow('Not a widget library')
  })
})

describe('milestone 10: publishing', () => {
  it('writes each widget to a file named for what is in it, and an index naming them with their match', () => {
    const { index, files } = createPublication(kit, [card, quote])
    expect(Object.keys(files)).toEqual([expect.stringMatching(/^widgets\/card\.\w+\.json$/), expect.stringMatching(/^widgets\/quote\.\w+\.json$/), 'index.json'])
    expect(index).toMatchObject({ format: 'blocks-index', version: 1, kit: 'stories' })
    expect(index.widgets[0]).toEqual({ id: 'card', match: card.match, file: Object.keys(files)[0] })
    expect(JSON.parse(files[index.widgets[0].file])).toEqual(card)
    expect(JSON.parse(files['index.json'])).toEqual(index)
  })

  it("names a widget's file anew only when the widget changes", () => {
    const fileOf = (definition) => createPublication(kit, [definition]).index.widgets[0].file
    expect(fileOf(card)).toBe(fileOf(structuredClone(card)))
    expect(fileOf({ ...card, name: 'Card' })).not.toBe(fileOf(card))
  })
})

/** A fetch that answers `files` as a server at https://news.test/published/ would, and counts what it's asked for. */
function serve(files) {
  return vi.fn(async (url) => {
    const name = String(url).replace('https://news.test/published/', '')
    const text = files[name]
    return text === undefined ? { ok: false, status: 404, json: async () => ({}) } : { ok: true, status: 200, json: async () => JSON.parse(text) }
  })
}
const asked = (fetch) => fetch.mock.calls.map(([url]) => String(url).replace('https://news.test/published/', ''))
const loaderFor = (files) => {
  const fetch = serve(files)
  return { fetch, library: createLibraryLoader(kit, 'https://news.test/published/index.json', { fetch }) }
}

describe('milestone 10: the loader', () => {
  it('reads the index, and loads no widget until one is asked for', async () => {
    const { fetch, library } = loaderFor(createPublication(kit, [card, quote]).files)
    await library.ready
    expect(library.index.value.widgets.map((w) => w.id)).toEqual(['card', 'quote'])
    expect(library.definitions.value).toEqual([])
    expect(asked(fetch)).toEqual(['index.json'])
  })

  it("picks a widget for some data from the index's match, without loading it", async () => {
    const { fetch, library } = loaderFor(createPublication(kit, [card, quote]).files)
    await library.ready
    expect(library.pick({ type: 'quote' })).toBe('quote')
    expect(library.pick({ type: 'video' })).toBeUndefined()
    expect(asked(fetch)).toEqual(['index.json'])
  })

  it('loads a widget by id, or for some data, once however often it is asked', async () => {
    const { fetch, library } = loaderFor(createPublication(kit, [card, quote]).files)
    expect(await library.loadFor({ type: 'quote' })).toEqual(quote)
    await Promise.all([library.load('quote'), library.load('quote')])
    expect(library.definitions.value).toEqual([quote])
    expect(asked(fetch).filter((file) => file.startsWith('widgets/'))).toHaveLength(1)
  })

  it("skips a widget that doesn't draw with the kit, saying why", async () => {
    const { library } = loaderFor(createPublication(kit, [card, broken]).files)
    expect(await library.load('broken')).toBeUndefined()
    expect(library.skipped.value).toEqual([{ id: 'broken', issues: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
    expect(library.definitions.value).toEqual([])
  })

  it("says why in error when the index can't be read", async () => {
    const { library } = loaderFor({})
    await expect(library.ready).rejects.toThrow(LibraryError)
    expect(library.error.value.message).toBe('/published/index.json answered 404')
  })

  it("puts the library's vars over the kit's themes", async () => {
    const { library } = loaderFor(createPublication(kit, [card], { vars: { accent: 'teal' } }).files)
    await library.ready
    expect(library.kit.value.themes[0].values['--w-accent']).toBe('teal')
  })
})
