import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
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

  it('leaves out the kit when it has no id, and vars when there are none', () => {
    const { index } = createPublication(createKit(), [mini], { vars: {} })
    expect(index).not.toHaveProperty('kit')
    expect(index).not.toHaveProperty('vars')
  })

  it('puts the library’s icon set in the index, what’s well formed of it, and none for an empty one', () => {
    expect(createPublication(kit, [mini], { icons: { base: 'lucide', custom: { star: '<svg/>', blank: ' ' } } }).index.icons).toEqual({
      base: 'lucide',
      custom: { star: '<svg/>' },
    })
    expect(createPublication(kit, [mini], { icons: {} }).index).not.toHaveProperty('icons')
  })
})
