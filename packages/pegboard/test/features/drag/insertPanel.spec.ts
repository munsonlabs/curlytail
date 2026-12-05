import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import InsertPanel from '@/features/drag/components/InsertPanel/InsertPanel.vue'
import { searchInsertGroups } from '@/features/drag/components/InsertPanel/scripts/insertItems'
import type { InsertGroup, InsertItem } from '@/features/drag/components/InsertPanel/scripts/InsertPanel.types'

const GROUPS: InsertGroup[] = [
  {
    label: 'Layout',
    items: [
      { label: 'Stack', icon: 'i-lucide-rows-3', drag: { block: 'Stack' } },
      { label: 'Grid', icon: 'i-lucide-grid-2x2', keywords: ['columns'] },
    ],
  },
  { label: 'Content', hint: 'What a page says.', items: [{ label: 'Éclair', key: 'eclair', description: 'A cake' }] },
]
const stubs = { BaseIcon: true }
const labels = (wrapper: VueWrapper) => wrapper.findAll('.insert-panel-item-label').map((label) => label.text())

describe('InsertPanel', () => {
  it('searches by label and keywords, ignoring case and accents, and leaves out empty groups', () => {
    expect(searchInsertGroups(GROUPS, 'COLUMNS').map((group) => group.items.map((item) => item.label))).toEqual([['Grid']])
    expect(searchInsertGroups(GROUPS, 'eclair')[0].label).toBe('Content')
    expect(searchInsertGroups(GROUPS, '  ')).toEqual(GROUPS)
  })

  it('inserts an item clicked, or the first found when Enter is pressed in its search', async () => {
    const wrapper = mount(InsertPanel, { props: { groups: GROUPS, note: 'Click to add.' }, global: { stubs } })
    expect(wrapper.text()).toContain('Click to add.')
    expect(wrapper.text()).toContain('What a page says.')
    await wrapper.findAll('.insert-panel-item')[1].trigger('click')
    expect(wrapper.emitted<[InsertItem]>('insert')![0][0].label).toBe('Grid')

    await wrapper.find('input').setValue('ecl')
    expect(labels(wrapper)).toEqual(['Éclair'])
    expect(wrapper.find('.insert-panel-item').attributes('title')).toBe('A cake')
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted<[InsertItem]>('insert')![1][0].key).toBe('eclair')

    await wrapper.find('input').setValue('zebra')
    expect(wrapper.text()).toContain('Nothing is called “zebra”.')
  })

  it('says why nothing can be inserted while it’s unavailable, and leaves out its search when asked', () => {
    const unavailable = mount(InsertPanel, { props: { groups: GROUPS, unavailable: 'Not while a variant is pinned.' }, global: { stubs } })
    expect(unavailable.text()).toBe('Not while a variant is pinned.')
    const plain = mount(InsertPanel, { props: { groups: GROUPS, searchable: false }, global: { stubs } })
    expect(plain.find('input').exists()).toBe(false)
    expect(labels(plain)).toEqual(['Stack', 'Grid', 'Éclair'])
  })

  it('draws its #icon slot in place of an item’s icon, as a preview', () => {
    const wrapper = mount(InsertPanel, {
      props: { groups: GROUPS, searchable: false },
      slots: { icon: ({ item }) => `[${item.label}]` },
      global: { stubs },
    })
    expect(wrapper.find('.insert-panel-item').text()).toContain('[Stack]')
  })
})
