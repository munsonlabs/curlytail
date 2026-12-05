import { describe, expect, it } from 'vite-plus/test'
import type { Component } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import NumberField from '@/components/fields/NumberField/NumberField.vue'
import type { NumberValue } from '@/types/fields'

// As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
const field = (props: Record<string, unknown>) => mount(NumberField as Component, { props: { label: 'W', ...props } })
const emitted = (wrapper: VueWrapper) => wrapper.emitted<[NumberValue]>('update:modelValue')?.map(([value]) => value)

describe('NumberField', () => {
  it('steps with the arrows, ten at a time with Shift and a tenth with Alt', async () => {
    const wrapper = field({ modelValue: '12px', units: ['px', 'rem'] })
    const input = wrapper.get('input')
    await input.trigger('keydown', { key: 'ArrowUp' })
    await input.trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    await input.trigger('keydown', { key: 'ArrowUp', altKey: true })
    expect(emitted(wrapper)).toEqual(['13px', '2px', '12.1px'])
  })

  it('keeps within its min and max', async () => {
    const wrapper = field({ modelValue: 2, min: 0, max: 5 })
    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    expect(emitted(wrapper)).toEqual([0])
  })

  it('reads what’s typed on Enter: a unit it allows, or a sum, in the unit it’s in', async () => {
    const wrapper = field({ modelValue: '1rem', units: ['px', 'rem'] })
    const input = wrapper.get('input')
    await input.setValue('12px')
    await input.trigger('keydown', { key: 'Enter' })
    await wrapper.setProps({ modelValue: '12px' })
    await input.setValue('12+4')
    await input.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toEqual(['12px', '16px'])
  })

  it('gives a number when it has no unit, and an empty value when it’s emptied', async () => {
    const wrapper = field({ modelValue: 3 })
    const input = wrapper.get('input')
    await input.setValue('4*2')
    await input.trigger('blur')
    await input.setValue('')
    await input.trigger('blur')
    expect(emitted(wrapper)).toEqual([8, ''])
  })

  it('steps from its placeholder when it’s empty, in its unit', async () => {
    const wrapper = field({ modelValue: '', placeholder: '1rem', units: ['px', 'rem'] })
    await wrapper.get('input').trigger('keydown', { key: 'ArrowUp' })
    expect(emitted(wrapper)).toEqual(['2rem'])
  })

  it('marks what it can’t read, and puts the value back on leaving it', async () => {
    const wrapper = field({ modelValue: '12px', units: ['px'] })
    const input = wrapper.get('input')
    await input.setValue('12em')
    expect(input.attributes('aria-invalid')).toBe('true')
    await input.trigger('blur')
    expect(input.element.value).toBe('12px')
    expect(emitted(wrapper)).toBeUndefined()
  })

  it('gives what isn’t a number as it’s typed when it allows text', async () => {
    const wrapper = field({ modelValue: '12px', units: ['px'], allowText: true })
    const input = wrapper.get('input')
    await input.setValue(' var(--gap) ')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    await input.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toEqual(['var(--gap)'])
  })

  it('is a spin button named for a screen reader', () => {
    const input = field({ modelValue: '4px', units: ['px'], name: 'Width', min: 0 }).get('input')
    expect(input.attributes()).toMatchObject({ role: 'spinbutton', 'aria-label': 'Width', 'aria-valuenow': '4', 'aria-valuemin': '0' })
  })
})
