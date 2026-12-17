import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { CanvasPlaceholder } from '@/index'
import type { CanvasPlaceholderProps } from '@/index'

const placeholder = (props: CanvasPlaceholderProps) => mount(CanvasPlaceholder, { props, global: { stubs: { BaseIcon: true } } })

describe('CanvasPlaceholder', () => {
  it('names what it stands in for, and says why it’s empty', () => {
    const wrapper = placeholder({ label: 'Image', note: 'story.image is empty here' })
    expect(wrapper.find('.canvas-placeholder-label').text()).toBe('Image')
    expect(wrapper.find('.canvas-placeholder-note').text()).toBe('story.image is empty here')
    expect(wrapper.attributes('data-tone')).toBe('neutral')
  })

  it('leads with its icon, and says nothing more without a note', () => {
    const wrapper = placeholder({ label: 'Video', icon: 'i-lucide-video' })
    expect(wrapper.find('.canvas-placeholder-icon').exists()).toBe(true)
    expect(wrapper.find('.canvas-placeholder-note').exists()).toBe(false)
  })

  it('is drawn as an error for one that failed', () => {
    expect(placeholder({ label: 'Poll', tone: 'error' }).attributes('data-tone')).toBe('error')
  })
})
