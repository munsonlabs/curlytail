import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseVisuallyHidden from '@/components/base/BaseVisuallyHidden/BaseVisuallyHidden.vue'

describe('BaseVisuallyHidden', () => {
  it('keeps its words in the line, clipped out of sight rather than hidden', () => {
    const hidden = mount(BaseVisuallyHidden, { slots: { default: 'Error:' } })
    expect(hidden.element.tagName).toBe('SPAN')
    expect(hidden.text()).toBe('Error:')
    expect(hidden.attributes('aria-hidden')).toBeUndefined()
    const style = (hidden.element as HTMLElement).style
    expect([style.position, style.width, style.height, style.overflow]).toEqual(['absolute', '1px', '1px', 'hidden'])
  })

  it('is drawn as the element it’s given', () => {
    expect(mount(BaseVisuallyHidden, { props: { as: 'div' } }).element.tagName).toBe('DIV')
  })
})
