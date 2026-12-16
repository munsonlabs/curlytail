import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import CanvasFrame from '@/components/canvas/CanvasFrame/CanvasFrame.vue'

const frame = (props: Record<string, unknown>, slots = {}) => mount(CanvasFrame, { props, slots, global: { stubs: { BaseIcon: true } } })

describe('CanvasFrame', () => {
  it('draws what it holds on its paper, as wide as it says, under a tag of its label and meta', () => {
    const wrapper = frame({ label: 'Rail strike', width: 280 }, { default: () => h('p', 'A widget'), meta: () => '280' })
    expect(wrapper.get('.canvas-frame-paper').text()).toBe('A widget')
    expect(wrapper.get('.canvas-frame-paper').attributes('style')).toBe('width: 280px;')
    expect(wrapper.get('.canvas-frame-label').text()).toBe('Rail strike')
    expect(wrapper.get('.canvas-frame-meta').text()).toBe('280')
  })

  it('is the one being edited unless it says not, its label then a button that asks to be', async () => {
    expect(frame({ label: 'One' }).attributes('data-focused')).toBe('true')
    expect(frame({ label: 'One' }).get('.canvas-frame-label').element.tagName).toBe('SPAN')
    const quiet = frame({ label: 'Two', focused: false })
    expect(quiet.attributes('data-focused')).toBeUndefined()
    await quiet.get('button.canvas-frame-label').trigger('click')
    expect(quiet.emitted('focus')).toHaveLength(1)
  })

  it('says its scheme, draws its paper in it, and has no tag with nothing to put in one', () => {
    const wrapper = frame({ scheme: 'dark' })
    expect(wrapper.attributes('data-scheme')).toBe('dark')
    expect(wrapper.get('.canvas-frame-paper').classes()).toContain('dark')
    expect(wrapper.find('.canvas-frame-tag').exists()).toBe(false)
  })
})
