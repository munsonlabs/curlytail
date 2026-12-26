import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { SlotRule, TreeNode } from '@curlytail/core'
import { slotAccepts, slotHasRoom, slotNames } from '@curlytail/core/editing'
import { builtinBlocks } from '../../src/blocks/builtin'

const kit = createKit({ sources: [{ id: 'story', setup: ({ data }) => data.value }] })
const text = (id: string, words: string, slot?: string): TreeNode => ({ id, type: 'Text', slot, props: { text: words } })
const draw = (root: TreeNode, data: unknown = {}) => mount(Widget, { props: { kit, definition: { version: 2, id: 'story', root }, data } })

const rail: { slots: Record<string, SlotRule> } = { slots: { default: { max: 2 }, actions: { accepts: ['Button'], max: 3 } } }

describe('a block’s slots', () => {
  it('put each child in the place its slot names, and one naming none in the default', () => {
    const card = { id: 'card', type: 'Card', children: [text('body', 'Body'), text('time', 'Footer', 'footer'), text('section', 'Header', 'header')] }
    const wrapper = draw(card)
    expect(wrapper.findAll('p').map((p) => p.text())).toEqual(['Header', 'Body', 'Footer'])
    expect(wrapper.get('.w-card-header').text()).toBe('Header')
    expect(wrapper.get('.w-card-body').text()).toBe('Body')
    expect(wrapper.get('.w-card-footer').text()).toBe('Footer')
  })

  it('draw no place a card has nothing for', () => {
    const wrapper = draw({ id: 'card', type: 'Card', children: [text('body', 'Body')] })
    expect(['.w-card-media', '.w-card-header', '.w-card-footer'].map((place) => wrapper.find(place).exists())).toEqual([false, false, false])
  })

  it('keep each child’s if and bindings, wherever it goes', () => {
    const footer: TreeNode = { id: 'by', type: 'Text', slot: 'footer', if: 'story.by', bind: { text: 'story.by' } }
    const card = { id: 'card', type: 'Card', children: [text('body', 'Body'), footer] }
    expect(draw(card, { by: 'A made-up reporter' }).get('.w-card-footer').text()).toBe('A made-up reporter')
    expect(draw(card).find('[data-node-id="by"]').exists()).toBe(false)
  })

  it('are named, but for the default, so a child knows what it may give', () => {
    expect(slotNames(builtinBlocks.Card)).toEqual(['header', 'media', 'footer'])
    expect(slotNames(rail)).toEqual(['actions'])
    expect(slotNames(builtinBlocks.Stack)).toEqual([])
  })

  it('take only the block types they accept, and any when they don’t say', () => {
    expect(slotAccepts(rail, 'actions', 'Button')).toBe(true)
    expect(slotAccepts(rail, 'actions', 'Text')).toBe(false)
    expect(slotAccepts(rail, undefined, 'Text')).toBe(true)
    expect(slotAccepts(builtinBlocks.Card, 'header', 'Image')).toBe(true)
  })

  it('have room until their max is reached, and always when they have none', () => {
    expect([2, 3].map((count) => slotHasRoom(rail, 'actions', count))).toEqual([true, false])
    expect([1, 2].map((count) => slotHasRoom(rail, undefined, count))).toEqual([true, false])
    expect(slotHasRoom(builtinBlocks.Card, 'footer', 40)).toBe(true)
  })
})
