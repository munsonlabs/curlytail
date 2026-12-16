import { describe, expect, it } from 'vite-plus/test'
import { dropItem, itemPosition } from '@curlytail/inspector'
import { childIds, kit, order, widget } from './fixtures'

describe('where something dragged lands', () => {
  it('splits a container in three, and anything else in two', () => {
    const at = (to: string, fraction: number) => itemPosition(kit, widget(), undefined, { node: 'title' }, to, fraction)
    expect([at('box', 0.1), at('box', 0.5), at('box', 0.9)]).toEqual(['before', 'inside', 'after'])
    expect([at('summary', 0.4), at('summary', 0.6)]).toEqual(['before', 'after'])
  })

  it('never on or inside itself, nor where a slot wouldn’t take it', () => {
    expect(itemPosition(kit, widget(), undefined, { node: 'box' }, 'body', 0.5)).toBeUndefined()
    expect(itemPosition(kit, widget(), undefined, { node: 'title' }, 'rail', 0.5)).toBeUndefined()
    expect(itemPosition(kit, widget(), undefined, { block: 'Button' }, 'rail', 0.5)).toBe('inside')
  })

  it('with a variant pinned, only among its siblings, and never a new block', () => {
    expect(itemPosition(kit, widget(), 'compact', { node: 'title' }, 'summary', 0.6)).toBe('after')
    expect(itemPosition(kit, widget(), 'compact', { node: 'title' }, 'body', 0.6)).toBeUndefined()
    expect(itemPosition(kit, widget(), 'compact', { block: 'Text' }, 'summary', 0.6)).toBeUndefined()
  })

  it('is nowhere for what it doesn’t know', () => {
    expect(itemPosition(kit, widget(), undefined, {}, 'summary', 0.2)).toBeUndefined()
  })
})

describe('dropping it', () => {
  it('moves a node before, after or inside, and says to select it', () => {
    const moved = dropItem(kit, widget(), undefined, { node: 'summary' }, 'title', 'before')
    expect(moved.id).toBe('summary')
    expect(childIds(moved.definition)).toEqual(['summary', 'title', 'box', 'list', 'rail'])
    expect(childIds(dropItem(kit, widget(), undefined, { node: 'title' }, 'box', 'inside').definition, 'box')).toEqual([
      'kicker',
      'body',
      'byline',
      'more',
      'title',
    ])
  })

  it('puts a node dropped beside another in that one’s slot', () => {
    const { definition } = dropItem(kit, widget(), undefined, { node: 'summary' }, 'kicker', 'after')
    expect(definition.root.children![1]!.children![1]).toEqual({ id: 'summary', type: 'Text', slot: 'header' })
  })

  it('reorders in the pinned variant, leaving the base', () => {
    const { definition } = dropItem(kit, widget(), 'compact', { node: 'summary' }, 'title', 'before')
    expect(order(definition)).toBe(order(widget()))
    expect(definition.variants![0]!.overrides!.card!.order![0]).toBe('summary')
  })

  it('adds a new block where it’s dropped, bound to the data in scope that fits it', () => {
    const { definition, id } = dropItem(kit, widget(), undefined, { block: 'Text' }, 'list', 'inside')
    expect(id).toBe('text')
    expect(definition.root.children![3]!.children![0]).toEqual({ id: 'text', type: 'Text', bind: { text: 'item.headline' } })
  })
})
