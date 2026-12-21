import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { productCard } from '../fixtures'

const draw = (definition: Definition) => mount(Widget, { props: { kit: createKit(), definition } })

describe('<Widget>', () => {
  it('draws a definition as nested elements, one per node, in order', () => {
    const wrapper = draw(productCard)
    const ids = wrapper.findAll('[data-node-id]').map((element) => element.attributes('data-node-id'))
    expect(ids).toEqual(['card', 'photo', 'name', 'footer', 'price', 'buy'])
    expect(wrapper.get('[data-node-id="footer"]').find('[data-node-id="buy"]').exists()).toBe(true)
  })

  it('marks the root with the widget’s id, and each node’s element with its own', () => {
    const wrapper = draw(productCard)
    expect(wrapper.find('[data-widget="product-card"]').exists()).toBe(true)
    expect(wrapper.get('[data-node-id="name"]').text()).toBe('Copper kettle')
  })

  it('draws nothing for a block it doesn’t know, and keeps drawing the rest', () => {
    const wrapper = draw({
      version: 2,
      id: 'odd',
      root: {
        id: 'card',
        type: 'Stack',
        children: [
          { id: 'odd', type: 'Hologram' },
          { id: 'name', type: 'Text', props: { text: 'Still here' } },
        ],
      },
    })
    expect(wrapper.find('[data-node-id="odd"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Still here')
  })

  it('never draws children inside a block that doesn’t hold them', () => {
    const wrapper = draw({
      version: 2,
      id: 'leaf',
      root: { id: 'name', type: 'Text', props: { text: 'Hi' }, children: [{ id: 'inner', type: 'Text' }] },
    })
    expect(wrapper.find('[data-node-id="inner"]').exists()).toBe(false)
  })

  it('never changes the definition it draws', () => {
    const before = structuredClone(productCard)
    draw(productCard)
    expect(productCard).toEqual(before)
  })
})
