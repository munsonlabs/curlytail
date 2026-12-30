import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { moveAcross } from '../../src/model/nodes'
import { widget } from './fixtures'

const info: Definition = {
  version: 2,
  id: 'info',
  root: {
    id: 'info',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text' },
      { id: 'more', type: 'Stack', children: [] },
    ],
  },
}
const ids = (definition: Definition) => definition.root.children!.map((child) => child.id)

describe('a block moved from one widget to another', () => {
  it('leaves the one it came from, and lands by the node it’s dropped on in the other, with what’s inside it', () => {
    const moved = moveAcross(widget(), info, 'box', 'title', 'after')!
    expect(ids(moved.from)).toEqual(['title', 'summary', 'list', 'rail'])
    expect(ids(moved.to)).toEqual(['title', 'box', 'more'])
    expect(moved.to.root.children![1]!.children!.map((child) => child.id)).toEqual(['kicker', 'body', 'byline', 'more-2'])
    expect(moved.id).toBe('box')
  })

  it('takes a free id where its own is taken, and leaves its slot and the variants behind', () => {
    const from = { ...widget(), variants: [{ id: 'compact', overrides: { title: { hidden: true } } }] }
    const moved = moveAcross(from, info, 'title', 'more', 'inside')!
    expect(moved.to.root.children![1]!.children).toEqual([
      { id: 'title-2', type: 'Text', props: { text: 'Hello', variant: 'title' }, style: { color: 'red' } },
    ])
    expect(moved.id).toBe('title-2')
    expect(moved.from.variants![0]!.overrides).toBeUndefined()
    expect(moveAcross(widget(), info, 'kicker', 'more', 'inside')!.to.root.children![1]!.children![0]!.slot).toBeUndefined()
  })

  it('never takes a widget’s root out of it, nor lands beside the other’s root', () => {
    expect(moveAcross(widget(), info, 'card', 'more', 'inside')).toBeUndefined()
    expect(moveAcross(widget(), info, 'title', 'info', 'after')).toBeUndefined()
  })
})
