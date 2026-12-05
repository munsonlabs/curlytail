import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'
import NameIdModal from '@/components/overlays/NameIdModal/NameIdModal.vue'

// The base parts as plain elements: the modal draws while open, an input is an input, a button a button.
const stubs = {
  BaseModal: defineComponent({
    props: ['open'],
    setup:
      (props, { slots }) =>
      () =>
        props.open ? h('div', [slots.body?.(), slots.footer?.()]) : null,
  }),
  BaseFormField: defineComponent({
    setup:
      (props, { slots }) =>
      () =>
        h('label', slots.default?.()),
  }),
  BaseInput: defineComponent({
    props: ['modelValue'],
    emits: ['update:modelValue'],
    setup:
      (props, { emit }) =>
      () =>
        h('input', { value: props.modelValue, onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value) }),
  }),
  BaseButton: defineComponent({
    props: ['label', 'disabled'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, disabled: props.disabled }, props.label),
  }),
}
// As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
const dialog = (props = {}) => mount(NameIdModal as Component, { props: { title: 'New page', open: true, ...props }, global: { stubs } })
const [nameField, idField] = [0, 1]
const create = (wrapper: VueWrapper) => wrapper.findAll('button').find((button) => button.text() === 'Create')!

describe('NameIdModal', () => {
  it('makes the id from the name, until the id is typed itself', async () => {
    const wrapper = dialog()
    await wrapper.findAll('input')[nameField].setValue('Home Page')
    expect(wrapper.emitted('update:id')!.at(-1)).toEqual(['home-page'])
    await wrapper.setProps({ id: 'home-page' })
    await wrapper.findAll('input')[idField].setValue('start')
    await wrapper.findAll('input')[nameField].setValue('Home')
    expect(wrapper.emitted('update:id')!.at(-1)).toEqual(['start'])
  })

  it('holds Create back until there’s an id, no error, and it’s ready', async () => {
    const wrapper = dialog({ id: '' })
    expect(create(wrapper).attributes('disabled')).toBeDefined()
    await wrapper.setProps({ id: 'home' })
    expect(create(wrapper).attributes('disabled')).toBeUndefined()
    await wrapper.setProps({ error: 'That id is taken' })
    expect(create(wrapper).attributes('disabled')).toBeDefined()
  })

  it('creates when its form is sent', async () => {
    const wrapper = dialog({ id: 'home' })
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('create')).toHaveLength(1)
  })
})
