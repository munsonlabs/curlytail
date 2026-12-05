import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import CanvasHint from '@/components/canvas/CanvasHint/CanvasHint.vue'

const hint = (props: Record<string, unknown>, slots = {}) => mount(CanvasHint, { props, slots, global: { stubs: { BaseIcon: true } } })

describe('CanvasHint', () => {
  it('says what it’s given, its actions after it, as a status', () => {
    const wrapper = hint({}, { default: () => h('span', 'Edits go to the base.'), actions: () => h('button', 'Follow') })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.text()).toBe('Edits go to the base.Follow')
    expect(wrapper.attributes('data-tone')).toBe('neutral')
  })

  it('leads with its icon and label, and is amber as a warning', () => {
    const wrapper = hint({ tone: 'warning', icon: 'i-lucide-footprints', label: 'Following:' })
    expect(wrapper.attributes('data-tone')).toBe('warning')
    expect(wrapper.find('.canvas-hint-label').text()).toBe('Following:')
    expect(wrapper.find('.canvas-hint-icon').exists()).toBe(true)
  })

  it('has no label when it’s given none', () => {
    expect(hint({}).find('.canvas-hint-label').exists()).toBe(false)
  })
})
