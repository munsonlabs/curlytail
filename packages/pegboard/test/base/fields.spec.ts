import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import BaseFormField from '@/components/base/BaseFormField/BaseFormField.vue'
import BaseInput from '@/components/base/BaseInput/BaseInput.vue'
import { rowsToFit } from '@/components/base/BaseTextarea/scripts/textareaRows'

describe('rowsToFit', () => {
  const measured = (lines: number) => ({ scrollHeight: lines * 20 + 12, padding: 12, lineHeight: 20 })

  it('grows to the lines it holds, from its own rows up to its most', () => {
    expect(rowsToFit(measured(1), 3)).toBe(3)
    expect(rowsToFit(measured(5), 3)).toBe(5)
    expect(rowsToFit(measured(9), 3, 6)).toBe(6)
  })
})

describe('BaseFormField', () => {
  it('gives the input in it the id its label is for', () => {
    const field = mount(BaseFormField, { props: { label: 'Name', help: 'Shown on the page.' }, slots: { default: () => h(BaseInput) } })
    const input = field.find('input')
    expect(field.find('label').attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-describedby')).toBe(field.find('.base-form-field-help').attributes('id'))
  })
})
