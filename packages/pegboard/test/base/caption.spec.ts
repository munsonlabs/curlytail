import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseCaption from '@/components/base/BaseCaption/BaseCaption.vue'

describe('BaseCaption', () => {
  it('says its text as a paragraph, small by default', () => {
    const caption = mount(BaseCaption, { props: { text: 'Saved a minute ago' } })
    expect(caption.element.tagName).toBe('P')
    expect(caption.attributes('data-size')).toBe('sm')
    expect(caption.get('[data-slot="text"]').text()).toBe('Saved a minute ago')
    expect(caption.find('[data-slot="icon"]').exists()).toBe(false)
  })

  it('draws its icon, its slot in place of its text, and the element it’s given', () => {
    const caption = mount(BaseCaption, {
      props: { icon: 'i-lucide-globe', as: 'span', text: 'Unused' },
      slots: { default: 'From <code>app.json</code>' },
    })
    expect(caption.element.tagName).toBe('SPAN')
    expect(caption.find('[data-slot="icon"]').exists()).toBe(true)
    expect(caption.get('[data-slot="text"]').html()).toContain('<code>app.json</code>')
  })
})
