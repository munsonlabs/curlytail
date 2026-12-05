import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import BaseFormField from '@/components/base/BaseFormField/BaseFormField.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'
import { filterGroups, optionFor, selectGroups } from '@/utils/selectItems'

describe('selectGroups', () => {
  it('reads strings, items and groups as options, each with a label and a value', () => {
    expect(selectGroups(['Inter', { label: 'Geist', icon: 'i-lucide-type' }, { label: 'Centre', value: 'center' }])).toEqual([
      [
        { type: 'item', label: 'Inter', value: 'Inter' },
        { type: 'item', label: 'Geist', value: 'Geist', icon: 'i-lucide-type', disabled: undefined },
        { type: 'item', label: 'Centre', value: 'center', icon: undefined, disabled: undefined },
      ],
    ])
  })

  it('keeps a group’s label and lines, and leaves empty groups out', () => {
    const groups = selectGroups([[{ type: 'label', label: 'Sans' }, 'Inter'], [], [{ type: 'separator' }, { label: 'Two', value: 2 }]])
    expect(groups.map((group) => group.map((entry) => entry.type))).toEqual([
      ['label', 'item'],
      ['separator', 'item'],
    ])
    expect(optionFor(groups, 2)?.label).toBe('Two')
    expect(optionFor(groups, 'Sans')).toBeUndefined()
  })
})

describe('filterGroups', () => {
  it('keeps the options containing what’s typed, case and accents aside, the closest first, and a group’s label with them', () => {
    const groups = selectGroups([
      [{ type: 'label', label: 'Sans' }, 'Inter', 'Geist'],
      [{ type: 'label', label: 'Serif' }, 'Newsreader', 'Söhne', 'News'],
    ])
    const labels = (typed: string) => filterGroups(groups, typed).map((group) => group.map((entry) => ('label' in entry ? entry.label : entry.type)))
    expect(labels('NEWS')).toEqual([['Serif', 'News', 'Newsreader']])
    expect(labels('sohne')).toEqual([['Serif', 'Söhne']])
    expect(labels('e')).toEqual([
      ['Sans', 'Inter', 'Geist'],
      ['Serif', 'Newsreader', 'Söhne', 'News'],
    ])
    expect(labels('zz')).toEqual([])
  })
})

describe('BaseSelect', () => {
  it('shows the picked option’s label, or its placeholder', () => {
    const items = [{ label: 'Centre', value: 'center' }]
    expect(
      mount(BaseSelect, { props: { items, modelValue: 'center' } })
        .find('[data-slot="value"]')
        .text(),
    ).toBe('Centre')
    expect(
      mount(BaseSelect, { props: { items, placeholder: 'Align' } })
        .find('[data-slot="placeholder"]')
        .text(),
    ).toBe('Align')
    expect(
      mount(BaseSelect, { props: { items, modelValue: 'justify' } })
        .find('[data-slot="value"]')
        .text(),
    ).toBe('justify')
  })

  it('takes a form field’s id for its button', () => {
    const field = mount(BaseFormField, { props: { label: 'Align' }, slots: { default: () => h(BaseSelect, { items: ['start'] }) } })
    expect(field.find('label').attributes('for')).toBe(field.find('button').attributes('id'))
  })
})
