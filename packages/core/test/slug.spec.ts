import { describe, expect, it } from 'vite-plus/test'
import { freeId, slug } from '../src/definitions/slug'

describe('ids from names', () => {
  it('turns a name into an id: lower case, anything else a single hyphen, none at the ends', () => {
    expect(slug('Product Card')).toBe('product-card')
    expect(slug('  Price (£)! ')).toBe('price')
    expect(slug('Add to basket')).toBe('add-to-basket')
  })

  it('answers the id itself when it’s free, else the first numbered one that is', () => {
    expect(freeId(new Set(['card']), 'name')).toBe('name')
    expect(freeId(new Set(['name', 'name-2']), 'name')).toBe('name-3')
  })
})
