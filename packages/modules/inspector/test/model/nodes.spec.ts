import { describe, expect, it } from 'vite-plus/test'
import {
  addBeside,
  addNode,
  duplicateNode,
  moveBy,
  moveNode,
  moveTo,
  placeFor,
  removeNode,
  setHidden,
  setSlot,
  wrapInStack,
} from '@curlytail/inspector'
import { childIds, kit, order, widget } from './fixtures'

describe('every edit', () => {
  it('returns a new definition and leaves the one it was given as it was', () => {
    const before = widget()
    const edits = [
      addBeside(kit, before, 'title', 'Text', 'after').definition,
      addNode(before, 'card', { id: 'new', type: 'Text' }),
      duplicateNode(before, 'box').definition,
      wrapInStack(before, 'title').definition,
      removeNode(before, 'summary'),
      moveNode(before, 'summary', 'card', 0),
      moveBy(before, undefined, 'summary', -1),
      setSlot(before, 'body', 'header'),
    ]
    for (const edited of edits) expect(edited).not.toBe(before)
    expect(before).toEqual(widget())
  })
})

describe('adding a node', () => {
  it('goes after what it’s added beside, in that one’s slot, with an id from its type', () => {
    const { definition, id } = addBeside(kit, widget(), 'kicker', 'Text', 'after')
    expect(id).toBe('text')
    expect(childIds(definition, 'box')).toEqual(['kicker', 'text', 'body', 'byline', 'more'])
    expect(definition.root.children![2]!.children![1]).toEqual({ id: 'text', type: 'Text', slot: 'header' })
  })

  it('goes inside a container, in the slot asked for, a container coming with room for children', () => {
    const { definition, id } = addBeside(kit, widget(), 'box', 'Stack', 'inside', 'footer')
    expect(definition.root.children![2]!.children!.at(-1)).toEqual({ id, type: 'Stack', slot: 'footer', children: [] })
  })

  it('is placed by what’s selected: inside a container, after anything else, at the end with nothing', () => {
    expect(placeFor(kit, widget(), 'box', 'Text')).toEqual({ parent: 'box', index: 4 })
    expect(placeFor(kit, widget(), 'kicker', 'Text')).toEqual({ parent: 'box', index: 1, slot: 'header' })
    expect(placeFor(kit, widget(), undefined, 'Text')).toEqual({ parent: 'card', index: 5 })
  })

  it('goes nowhere a slot wouldn’t take it', () => {
    expect(placeFor(kit, widget(), 'save', 'Text')).toBeUndefined()
    expect(placeFor(kit, widget(), 'rail', 'Text')).toEqual({ parent: 'card', index: 5 })
    expect(placeFor(kit, widget(), 'rail', 'Button')).toEqual({ parent: 'rail', index: 1 })
  })
})

describe('duplicating, wrapping and deleting', () => {
  it('duplicates a node after itself, renumbering it and what’s inside it', () => {
    const { definition, id } = duplicateNode(widget(), 'box')
    expect(id).toBe('box-2')
    expect(childIds(definition, 'box-2')).toEqual(['kicker-2', 'body-2', 'byline-2', 'more-2'])
  })

  it('wraps a node in a Stack where it was, the Stack taking its slot', () => {
    const { definition, id } = wrapInStack(widget(), 'kicker')
    expect(definition.root.children![2]!.children![0]).toEqual({ id, type: 'Stack', slot: 'header', children: [{ id: 'kicker', type: 'Text' }] })
  })

  it('deletes a node with what was inside it, and what every variant said of them', () => {
    const hidden = setHidden(widget(), 'compact', 'body', true)
    const removed = removeNode(hidden, 'box')
    expect(childIds(removed)).toEqual(['title', 'summary', 'list', 'rail'])
    expect(removed.variants![0]!.overrides).toBeUndefined()
  })

  it('never deletes the root', () => {
    const before = widget()
    expect(removeNode(before, 'card')).toBe(before)
  })
})

describe('moving a node', () => {
  it('keeps it among the siblings of its slot', () => {
    expect(childIds(moveBy(widget(), undefined, 'more', -1), 'box')).toEqual(['kicker', 'more', 'body', 'byline'])
    const before = widget()
    expect(moveBy(before, undefined, 'kicker', -1)).toBe(before)
    expect(moveBy(before, undefined, 'kicker', 1)).toBe(before)
  })

  it('keeps its slot moving within its parent, and leaves it moving to another', () => {
    expect(moveNode(widget(), 'kicker', 'box', 3).root.children![2]!.children![3]).toEqual({ id: 'kicker', type: 'Text', slot: 'header' })
    expect(moveNode(widget(), 'kicker', 'card', 0).root.children![0]).toEqual({ id: 'kicker', type: 'Text' })
  })

  it('never into itself', () => {
    const before = widget()
    expect(moveNode(before, 'box', 'box', 0)).toBe(before)
  })

  it('in a pinned variant, reorders it there, leaving the base, and refuses a move between parents', () => {
    const reordered = moveTo(widget(), 'compact', 'summary', 'card', 0)
    expect(order(reordered)).toBe(order(widget()))
    expect(reordered.variants![0]!.overrides!.card!.order).toEqual(['summary', 'title', 'box', 'list', 'rail'])
    const before = widget()
    expect(moveTo(before, 'compact', 'summary', 'box', 0)).toBe(before)
  })
})
