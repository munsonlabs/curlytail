import { describe, expect, it } from 'vite-plus/test'
import { LibraryError, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createLibrary, createPublication, loadLibrary } from '@curlytail/core/editing'
import { kitStamp } from '../../src/kit/kitManifest'
import { productCard } from '../fixtures'

const kit = createKit({
  id: 'shop',
  sources: [{ id: 'product', fields: { title: { type: 'string' } }, setup: ({ data }) => data.value }],
})

const mini: Definition = {
  version: 2,
  id: 'mini',
  name: 'Mini',
  match: [{ path: 'kind', op: 'equals', value: 'product' }],
  root: { id: 'card', type: 'Stack', children: [{ id: 'title', type: 'Text', bind: { text: 'product.title' } }] },
}

const broken: Definition = { ...mini, id: 'broken', name: 'Broken', root: { id: 'x', type: 'Hologram' } }

describe('createLibrary', () => {
  it('puts every widget in one file, in order, saying which kit and when', () => {
    const library = createLibrary(kit, [productCard, mini], { publishedAt: new Date('2026-10-10T09:00:00Z') })
    expect(library).toEqual({
      format: 'blocks-library',
      version: 1,
      kit: 'shop',
      publishedAt: '2026-10-10T09:00:00.000Z',
      widgets: [productCard, mini],
    })
  })

  it('leaves out the kit when it has no id, and vars when there are none', () => {
    expect(createLibrary(createKit(), [mini], { vars: {} })).toEqual({ format: 'blocks-library', version: 1, widgets: [mini] })
  })

  it('carries the library’s own vars', () => {
    expect(createLibrary(kit, [mini], { vars: { accent: '#0a7' } }).vars).toEqual({ accent: '#0a7' })
  })
})

describe('loadLibrary', () => {
  it('reads a library back, through JSON too', () => {
    const loaded = loadLibrary(kit, JSON.stringify(createLibrary(kit, [productCard, mini], { publishedAt: '2026-10-10T09:00:00.000Z' })))
    expect(loaded).toEqual({ widgets: [productCard, mini], skipped: [], vars: {}, publishedAt: '2026-10-10T09:00:00.000Z' })
  })

  it('skips a widget with errors, saying why, and still loads the rest', () => {
    const loaded = loadLibrary(kit, createLibrary(kit, [mini, broken]))
    expect(loaded.widgets.map((widget) => widget.id)).toEqual(['mini'])
    expect(loaded.skipped).toEqual([{ id: 'broken', name: 'Broken', issues: [{ nodeId: 'x', message: 'Unknown block "Hologram"' }] }])
  })

  it('loads a widget with only warnings, as it draws', () => {
    const leftover = { ...mini, id: 'leftover', root: { ...mini.root, props: { renamedSince: 'end' } } }
    expect(loadLibrary(kit, [leftover])).toMatchObject({ widgets: [leftover], skipped: [] })
  })

  it('skips the second widget with an id, and what isn’t a widget, by its place when it has no id', () => {
    const loaded = loadLibrary(kit, [mini, { ...mini, name: 'Mini again' }, 'nope', { id: 'rootless', root: null }])
    expect(loaded.widgets).toEqual([mini])
    expect(loaded.skipped.map((skipped) => [skipped.id, skipped.issues[0].message])).toEqual([
      ['mini', 'Another widget is "mini" already: ids are unique in a library'],
      ['#3', 'Not a widget definition: it needs a root'],
      ['rootless', 'Not a widget definition: it needs a root'],
    ])
  })

  it('reads the library’s vars, ignoring any that aren’t an object', () => {
    expect(loadLibrary(kit, createLibrary(kit, [mini], { vars: { accent: '#0a7' } })).vars).toEqual({ accent: '#0a7' })
    expect(loadLibrary(kit, { widgets: [mini], vars: ['nope'] }).vars).toEqual({})
  })

  it('throws a LibraryError only for what isn’t a library, or a format it can’t read', () => {
    expect(() => loadLibrary(kit, '{ nope')).toThrow(LibraryError)
    expect(() => loadLibrary(kit, { widgets: 'none' })).toThrow('Not a widget library')
    expect(() => loadLibrary(kit, { format: 'other', widgets: [] })).toThrow('Unknown format "other"')
    expect(() => loadLibrary(kit, { format: 'blocks-library', version: 9, widgets: [] })).toThrow('newer than this version of Curlytail')
  })
})

describe('createPublication', () => {
  it('answers an index and a file per widget, each named by a hash of what’s in it, the index last', () => {
    const { index, files } = createPublication(kit, [productCard, mini], { publishedAt: '2026-10-10T09:00:00.000Z' })
    expect(Object.keys(files)).toEqual([
      expect.stringMatching(/^widgets\/product-card\.[a-z0-9]+\.json$/),
      expect.stringMatching(/^widgets\/mini\.[a-z0-9]+\.json$/),
      'index.json',
    ])
    expect(index).toEqual({
      format: 'blocks-index',
      version: 1,
      kit: 'shop',
      publishedAt: '2026-10-10T09:00:00.000Z',
      checked: kitStamp(kit),
      widgets: [
        { id: 'product-card', file: Object.keys(files)[0] },
        { id: 'mini', name: 'Mini', match: mini.match, file: Object.keys(files)[1] },
      ],
    })
    expect(JSON.parse(files[index.widgets[1].file])).toEqual(mini)
    expect(JSON.parse(files['index.json'])).toEqual(index)
  })

  it('names the same widget published twice the same, and a changed one anew', () => {
    const fileOf = (definition: Definition) => createPublication(kit, [definition]).index.widgets[0].file
    expect(fileOf(structuredClone(mini))).toBe(fileOf(mini))
    expect(fileOf({ ...mini, name: 'Changed' })).not.toBe(fileOf(mini))
  })

  it('puts the library’s vars in the index, leaving each widget’s file as it was', () => {
    const plain = createPublication(kit, [mini])
    const themed = createPublication(kit, [mini], { vars: { accent: '#0a7' } })
    expect(themed.index.vars).toEqual({ accent: '#0a7' })
    expect(themed.index.widgets[0].file).toBe(plain.index.widgets[0].file)
    expect(plain.index).not.toHaveProperty('vars')
  })

  it('puts the library’s icon set in the index, what’s well formed of it, and none for an empty one', () => {
    expect(createPublication(kit, [mini], { icons: { base: 'lucide', custom: { star: '<svg/>', blank: ' ' } } }).index.icons).toEqual({
      base: 'lucide',
      custom: { star: '<svg/>' },
    })
    expect(createPublication(kit, [mini], { icons: {} }).index).not.toHaveProperty('icons')
  })
})
