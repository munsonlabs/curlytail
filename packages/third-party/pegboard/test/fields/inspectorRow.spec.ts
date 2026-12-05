import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, type Component } from 'vue'
import InspectorRow from '@/components/fields/InspectorRow/InspectorRow.vue'
import { canReset } from '@/components/fields/InspectorRow/scripts/inspectorRow'

const stubs = {
  BaseTooltip: defineComponent({
    setup:
      (props, { slots }) =>
      () =>
        slots.default?.(),
  }),
  BaseButton: defineComponent({
    setup:
      (props, { attrs }) =>
      () =>
        h('button', attrs),
  }),
}
const field = '<template #default="{ id, mixed }"><input :id="id" :placeholder="mixed ? \'Mixed\' : \'\'" /></template>'
// As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
const mountRow = (props = {}) =>
  mount(InspectorRow as Component, { props: { label: 'Gap', ...props }, slots: { default: field }, global: { stubs }, attachTo: document.body })

describe('canReset', () => {
  it('is what it’s told, or the value against its default, compared by contents', () => {
    expect(canReset({ value: 4, defaultValue: 4 })).toBe(false)
    expect(canReset({ value: 8, defaultValue: 4 })).toBe(true)
    expect(canReset({ value: [1, 2], defaultValue: [1, 2] })).toBe(false)
    expect(canReset({ value: 8 })).toBe(false)
    expect(canReset({ value: 4, defaultValue: 4, changed: true })).toBe(true)
  })
})

describe('InspectorRow', () => {
  it('labels its field, and offers a reset when the value isn’t its default', async () => {
    const row = mountRow({ value: 4, defaultValue: 4 })
    expect(row.find('label').attributes('for')).toBe(row.find('input').attributes('id'))
    expect(row.find('[aria-label="Reset Gap"]').exists()).toBe(false)
    await row.setProps({ value: 8 })
    await row.find('[aria-label="Reset Gap"]').trigger('click')
    expect(row.emitted('reset')).toHaveLength(1)
    row.unmount()
  })

  it('says it’s mixed, then opens its field for a value that sets them all, Escape going back', async () => {
    const row = mountRow({ mixed: true, value: 8, defaultValue: 4 })
    expect(row.find('input').exists()).toBe(false)
    expect(row.find('[aria-label="Reset Gap"]').exists()).toBe(false)
    const mixed = row.find('.inspector-row-mixed')
    expect([mixed.text(), mixed.attributes('id')]).toEqual(['Mixed', row.find('label').attributes('for')])
    await mixed.trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(row.find('input').element)
    expect(row.find('input').attributes('placeholder')).toBe('Mixed')
    await row.find('input').trigger('keydown', { key: 'Escape' })
    expect(row.find('.inspector-row-mixed').exists()).toBe(true)
    row.unmount()
  })
})
