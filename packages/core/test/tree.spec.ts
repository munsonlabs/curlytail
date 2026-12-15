import { describe, expect, it } from 'vite-plus/test'
import { reactive } from 'vue'
import { clone, findNode, parentOf, pathTo } from '@curlytail/core/editing'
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

  it('finds the node holding another, and nothing for the root or an id that isn’t there', () => {
    expect(parentOf(productCard.root, 'price')?.id).toBe('footer')
    expect(parentOf(productCard.root, 'card')).toBeUndefined()
    expect(parentOf(productCard.root, 'missing')).toBeUndefined()
  })

  it('answers the ids from the root down to a node, and none for an id that isn’t there', () => {
    expect(pathTo(productCard.root, 'buy')).toEqual(['card', 'footer', 'buy'])
    expect(pathTo(productCard.root, 'card')).toEqual(['card'])
    expect(pathTo(productCard.root, 'missing')).toEqual([])
  })
})

describe('a copy of a definition', () => {
  it('is equal but its own, a Vue proxy’s too, so changing it changes nothing it was copied from', () => {
    const copy = clone(reactive(productCard))
    expect(copy).toEqual(productCard)
    copy.root.children![0]!.id = 'changed'
    expect(productCard.root.children![0]!.id).toBe('photo')
  })
})
