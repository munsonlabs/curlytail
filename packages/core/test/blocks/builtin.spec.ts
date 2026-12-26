import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Kit, TreeNode } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import { builtinBlocks } from '../../src/blocks/builtin'

const draw = (root: TreeNode, kit: Kit = createKit()) => mount(Widget, { props: { kit, definition: { version: 2, id: 'test', root } } })

describe('the built-in blocks', () => {
  it('are each with its type, whether it holds children, its props and its component', () => {
    expect(Object.keys(builtinBlocks)).toEqual([
      'Stack',
      'Box',
      'Card',
      'Grid',
      'Repeat',
      'Text',
      'Time',
      'Image',
      'Avatar',
      'Badge',
      'Rating',
      'Progress',
      'Button',
      'Link',
      'Spacer',
      'Divider',
      'Widget',
    ])
    for (const [type, block] of Object.entries(builtinBlocks)) {
      expect(block.type).toBe(type)
      expect(typeof block.container).toBe('boolean')
      expect(block.props).toBeTypeOf('object')
      expect(block.component).toBeDefined()
    }
  })

  it('give a prop the node leaves out its spec’s default, not false', () => {
    const stack = draw({ id: 'card', type: 'Stack', children: [] })
    expect(stack.get('[data-node-id="card"]').attributes('style')).toContain('flex-direction: column')
    const button = draw({ id: 'buy', type: 'Button', props: { label: 'Buy' } })
    expect(button.get('button').attributes('aria-pressed')).toBeUndefined()
    expect(draw({ id: 'name', type: 'Text' }).text()).toBe('Text')
  })

  it('draw their own class on their root element, beside what the node passes through', () => {
    const wrapper = draw({ id: 'card', type: 'Box', children: [] })
    expect(wrapper.get('[data-node-id="card"]').classes()).toContain('w-box')
  })

  it('draw a Text as a heading for a title, a paragraph otherwise', () => {
    expect(
      draw({ id: 't', type: 'Text', props: { text: 'Hi', variant: 'title' } })
        .find('h3')
        .exists(),
    ).toBe(true)
    expect(
      draw({ id: 't', type: 'Text', props: { text: 'Hi' } })
        .find('p')
        .exists(),
    ).toBe(true)
    expect(
      draw({ id: 't', type: 'Text', props: { text: '' } })
        .find('.w-text')
        .exists(),
    ).toBe(false)
  })

  it('draw a Button’s active label when it’s active', () => {
    const wrapper = draw({ id: 'follow', type: 'Button', props: { label: 'Follow', activeLabel: 'Following', active: true } })
    expect(wrapper.text()).toBe('Following')
    expect(wrapper.get('button').classes()).toContain('is-active')
  })

  it('draw a Button’s icon before its label with the kit’s Icon, its active icon when it’s active', () => {
    const follow: TreeNode = { id: 'follow', type: 'Button', props: { label: 'Follow', activeLabel: 'Following', icon: 'plus', activeIcon: 'check' } }
    const withIcons = createKit({ blocks: [iconBlock] })
    const off = draw(follow, withIcons)
    expect(off.findComponent({ name: 'CurlytailIcon' }).props()).toMatchObject({ name: 'plus', size: 'var(--w-button-icon-size)' })
    expect(off.get('button').text()).toBe('Follow')
    const on = draw({ ...follow, props: { ...follow.props, active: true } }, withIcons)
    expect(on.findComponent({ name: 'CurlytailIcon' }).props('name')).toBe('check')
    expect(on.get('button').text()).toBe('Following')
  })

  it('draw a Button’s label alone when the kit has no Icon, and its icon after the label when asked', () => {
    const next: TreeNode = { id: 'next', type: 'Button', props: { label: 'Next', icon: 'arrow-right' } }
    const plain = draw(next)
    expect(plain.find('.w-icon').exists()).toBe(false)
    expect(plain.get('button').text()).toBe('Next')
    expect(plain.get('button').classes()).not.toContain('is-icon-end')
    const after = draw({ ...next, props: { ...next.props, iconPosition: 'end' } }, createKit({ blocks: [iconBlock] }))
    expect(after.get('button').classes()).toContain('is-icon-end')
    expect(after.find('.w-icon').exists()).toBe(true)
  })

  it('link only to an address on the page’s site or a safe scheme', () => {
    const href = (value: string) =>
      draw({ id: 'l', type: 'Link', props: { text: 'More', href: value } })
        .get('a')
        .attributes('href')
    expect(href('https://example.com')).toBe('https://example.com')
    expect(href('/stories/1')).toBe('/stories/1')
    expect(href('javascript:alert(1)')).toBeUndefined()
    expect(href(' java\tscript:alert(1)')).toBeUndefined()
  })

  it('draw a Spacer from its size, or growing to fill the space', () => {
    expect(
      draw({ id: 's', type: 'Spacer', props: { size: '24px' } })
        .get('.w-spacer')
        .attributes('style'),
    ).toContain('flex-basis: 24px')
    expect(
      draw({ id: 's', type: 'Spacer', props: { grow: true } })
        .get('.w-spacer')
        .attributes('style'),
    ).toContain('flex-grow: 1')
  })

  it('draws a Divider as a rule', () => {
    expect(draw({ id: 'd', type: 'Divider' }).find('hr.w-divider').exists()).toBe(true)
  })
})
