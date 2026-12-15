import { describe, expect, it } from 'vite-plus/test'
import { findNode } from '@curlytail/core/editing'
import { walk } from '../src/definitions/tree'
import { productCard } from './fixtures'

describe('walking a definition’s tree', () => {
  it('visits the root first, then each child in order, depth first', () => {
    const ids: string[] = []
    walk(productCard.root, (node) => ids.push(node.id))
    expect(ids).toEqual(['card', 'photo', 'name', 'footer', 'price', 'buy'])
  })

  it('finds a node by its id, however deep, and nothing for an id that isn’t there', () => {
    expect(findNode(productCard.root, 'buy')?.type).toBe('Button')
    expect(findNode(productCard.root, 'card')).toBe(productCard.root)
    expect(findNode(productCard.root, 'missing')).toBeUndefined()
  })
})
