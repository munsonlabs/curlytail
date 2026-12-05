import { describe, expect, it } from 'vite-plus/test'
import { flushPromises, mount } from '@vue/test-utils'
import BaseTabs from '@/components/base/BaseTabs/BaseTabs.vue'

const items = [
  { value: 'layers', label: 'Layers', disabled: true },
  { value: 'assets', label: 'Assets' },
  { value: 'history', label: 'History' },
]

describe('BaseTabs', () => {
  it('chooses the first tab that can be chosen, and draws its panel from the slot named for it', async () => {
    const tabs = mount(BaseTabs, { props: { items }, slots: { assets: '<p>Pictures</p>', history: '<p>Steps</p>' } })
    expect(tabs.get('[role="tab"][data-state="active"]').text()).toBe('Assets')
    await flushPromises()
    expect(tabs.get('[role="tabpanel"]:not([hidden])').text()).toBe('Pictures')
  })

  it('draws a panel with no slot of its own from `content`, and says its look for its styles', async () => {
    const tabs = mount(BaseTabs, {
      props: { items, modelValue: 'history', variant: 'link', size: 'sm' },
      slots: { content: '<template #content="{ item }">All of {{ item.label }}</template>' },
    })
    await flushPromises()
    expect(tabs.get('[role="tabpanel"]:not([hidden])').text()).toBe('All of History')
    expect(tabs.attributes()).toMatchObject({ 'data-variant': 'link', 'data-size': 'sm', 'data-orientation': 'horizontal' })
  })

  it('gives each of its parts the class `ui` names for it', async () => {
    const tabs = mount(BaseTabs, {
      props: { items, ui: { root: 'my-tabs', list: 'my-list', trigger: 'my-tab', label: 'my-label', content: 'my-panel' } },
      slots: { assets: 'Pictures' },
    })
    await flushPromises()
    expect(tabs.classes()).toContain('my-tabs')
    expect(tabs.get('[data-slot="list"]').classes()).toContain('my-list')
    expect(tabs.findAll('[data-slot="trigger"]').every((tab) => tab.classes('my-tab'))).toBe(true)
    expect(tabs.get('[data-slot="label"]').classes()).toContain('my-label')
    expect(tabs.get('[data-slot="content"]').classes()).toContain('my-panel')
  })
})
