import { describe, expect, it } from 'vitest'
import { draw } from './draw.js'

describe('milestone 1: a widget is JSON', () => {
  it('draws a Text with the words its props give', () => {
    const html = draw({ id: 'title', type: 'Text', props: { text: 'Rail strike called off' } }).html()
    expect(html).toContain('Rail strike called off')
  })

  it('draws a Stack with its children inside it, in order', () => {
    const wrapper = draw({
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'title', type: 'Text', props: { text: 'First' } },
        { id: 'summary', type: 'Text', props: { text: 'Second' } },
      ],
    })
    const texts = wrapper.findAll('[data-node-id="card"] p').map((p) => p.text())
    expect(texts).toEqual(['First', 'Second'])
  })

  it("gives a prop the node doesn't set its block's default", () => {
    const wrapper = draw({ id: 'card', type: 'Stack', children: [{ id: 't', type: 'Text', props: { text: 'Hi' } }] })
    expect(wrapper.get('[data-node-id="card"]').attributes('style')).toContain('flex-direction: column')
  })

  it('marks each node with its id, for an editor to find it', () => {
    expect(draw({ id: 'title', type: 'Text', props: { text: 'Hi' } }).find('[data-node-id="title"]').exists()).toBe(true)
  })

  it("draws nothing for a block it doesn't know, and keeps drawing the rest", () => {
    const wrapper = draw({
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'odd', type: 'Hologram' },
        { id: 'title', type: 'Text', props: { text: 'Still here' } },
      ],
    })
    expect(wrapper.find('[data-node-id="odd"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Still here')
  })
})
