import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseKbd from '@/components/base/BaseKbd/BaseKbd.vue'

describe('BaseButton', () => {
  it('says its colour, variant and size for its styles, and is square with an icon alone', () => {
    const button = mount(BaseButton, { props: { icon: 'i-lucide-x', color: 'neutral', variant: 'ghost', size: 'xs' } })
    expect(button.attributes()).toMatchObject({
      'data-color': 'neutral',
      'data-variant': 'ghost',
      'data-size': 'xs',
      'data-square': 'true',
      type: 'button',
    })
    expect(mount(BaseButton, { props: { label: 'Save' } }).attributes('data-square')).toBeUndefined()
  })

  it('draws its slots in place of its label and icons', () => {
    const button = mount(BaseButton, { props: { label: 'Send' }, slots: { trailing: '<kbd>⌘↵</kbd>' } })
    expect(button.text()).toBe('Send⌘↵')
  })
})

describe('BaseKbd', () => {
  it('draws a key by its name', () => {
    expect(mount(BaseKbd, { props: { value: 'enter' } }).text()).toBe('↵')
  })
})
