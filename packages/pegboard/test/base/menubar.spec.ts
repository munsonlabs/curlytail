import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseMenubar from '@/components/base/BaseMenubar/BaseMenubar.vue'

describe('BaseMenubar', () => {
  it('names each menu on the bar, a disabled one marked so', () => {
    const menubar = mount(BaseMenubar, {
      props: {
        menus: [
          { label: 'File', items: [] },
          { label: 'Edit', items: [], disabled: true },
        ],
      },
    })
    expect(menubar.attributes('role')).toBe('menubar')
    const triggers = menubar.findAll('[data-slot="trigger"]')
    expect(triggers.map((trigger) => trigger.text())).toEqual(['File', 'Edit'])
    expect(triggers[1].attributes('data-disabled')).toBe('')
  })

  it('gives each menu’s name the class `ui` names for a trigger', () => {
    const menubar = mount(BaseMenubar, { props: { menus: [{ label: 'File', items: [] }], ui: { trigger: 'my-trigger' } } })
    expect(menubar.get('[data-slot="trigger"]').classes()).toContain('my-trigger')
  })
})
