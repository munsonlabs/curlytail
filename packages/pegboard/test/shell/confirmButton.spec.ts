import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import ConfirmButton from '@/components/shell/ConfirmButton/ConfirmButton.vue'

const stubs = {
  BaseButton: defineComponent({
    props: ['label', 'color'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, 'data-color': props.color }, props.label),
  }),
}

describe('ConfirmButton', () => {
  it('asks first, in its colour, and confirms on the second click', async () => {
    const confirm = mount(ConfirmButton, { props: { label: 'Delete', question: 'Delete it?' }, global: { stubs } })
    const button = confirm.find('button')
    expect(button.text()).toBe('Delete')
    await button.trigger('click')
    expect([button.text(), button.attributes('data-color')]).toEqual(['Delete it?', 'error'])
    expect(confirm.emitted('confirm')).toBeUndefined()
    await button.trigger('click')
    expect([button.text(), confirm.emitted('confirm')]).toEqual(['Delete', [[]]])
  })

  it('asks its label with a question mark when it isn’t given a question', async () => {
    const button = mount(ConfirmButton, { props: { label: 'Discard' }, global: { stubs } }).find('button')
    await button.trigger('click')
    expect(button.text()).toBe('Discard?')
  })
})
