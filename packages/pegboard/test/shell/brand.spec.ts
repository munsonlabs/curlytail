import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import EditorBrand from '@/components/shell/EditorBrand/EditorBrand.vue'

describe('EditorBrand', () => {
  it('draws its mark, hidden from a screen reader, beside its name', () => {
    const brand = mount(EditorBrand, { props: { name: 'Inkwell', as: 'h1' }, slots: { mark: '<svg class="own-mark" />' } })
    expect(brand.element.tagName).toBe('H1')
    expect(brand.get('[data-slot="mark"]').attributes('aria-hidden')).toBe('true')
    expect(brand.find('.own-mark').exists()).toBe(true)
    expect(brand.get('[data-slot="name"]').text()).toBe('Inkwell')
  })

  it('is a link when it’s given where to go, its icon the mark when no slot draws one', () => {
    const brand = mount(EditorBrand, { props: { name: 'Inkwell', href: '#/', icon: 'i-lucide-sparkles' } })
    expect(brand.element.tagName).toBe('A')
    expect(brand.attributes('href')).toBe('#/')
    expect(brand.find('[data-slot="mark"]').exists()).toBe(true)
  })

  it('has no mark without one, and keeps a hidden name for a screen reader', () => {
    const brand = mount(EditorBrand, { props: { name: 'Inkwell', hideName: true } })
    expect(brand.find('[data-slot="mark"]').exists()).toBe(false)
    expect(brand.find('[data-slot="name"]').exists()).toBe(false)
    expect(brand.text()).toBe('Inkwell')
  })
})
