import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit, createRegionBlock } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'

const spot = createRegionBlock({ type: 'PageSpot', accepts: ['Text', 'Image'], max: 2 })
const kit = createKit({ blocks: [spot] })
const filled = (children: TreeNode[]) => ({ version: 2, id: 'spot', root: { id: 'spot', type: 'PageSpot', children } })
const text = (id: string): TreeNode => ({ id, type: 'Text', props: { text: id } })
const messages = (children: TreeNode[]) => validateDefinition(kit, filled(children)).map((problem) => problem.message)

describe('a region', () => {
  it('is a block a kit names, holding what its rule allows', () => {
    expect(spot).toMatchObject({ type: 'PageSpot', container: true, slots: { default: { accepts: ['Text', 'Image'], max: 2 } } })
    expect(createRegionBlock()).toMatchObject({ type: 'Region', slots: { default: {} } })
  })

  it('draws what an editor put in it, laid out as a stack', () => {
    const drawn = mount(Widget, { props: { kit, definition: filled([text('Hello'), text('There')]) } })
    expect(drawn.get('[data-node-id="spot"]').classes()).toContain('w-region')
    expect(drawn.findAll('.w-text').map((each) => each.text())).toEqual(['Hello', 'There'])
  })

  it('draws nothing to see when it’s empty, there for a page on its drafts to show as a place to drop', () => {
    const empty = mount(Widget, { props: { kit, definition: filled([]) } }).get('[data-node-id="spot"]')
    expect(empty.classes()).toEqual(['w-region', 'is-empty'])
    expect(empty.element.children).toHaveLength(0)
  })

  it('refuses a block it doesn’t accept, and one beyond its max', () => {
    expect(messages([text('a'), text('b')])).toEqual([])
    expect(messages([{ id: 'go', type: 'Button' }])).toEqual(["PageSpot's default slot doesn't take Button"])
    expect(messages([text('a'), text('b'), text('c')])).toEqual(["PageSpot's default slot has no room for another"])
  })
})
