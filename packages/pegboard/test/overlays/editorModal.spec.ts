import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import EditorModal from '@/components/overlays/EditorModal/EditorModal.vue'

// The base parts as plain elements: the modal draws its body and footer while it's open, a button is a button.
const stubs = {
  BaseModal: defineComponent({
    props: ['open', 'title', 'dismissible'],
    setup:
      (props, { slots }) =>
      () =>
        props.open
          ? h('div', { 'data-title': props.title, 'data-dismissible': String(props.dismissible) }, [slots.body?.(), slots.footer?.()])
          : null,
  }),
  BaseButton: defineComponent({
    props: ['label', 'loading', 'disabled', 'icon', 'color'],
    setup:
      (props, { attrs }) =>
      () =>
        h(
          'button',
          { ...attrs, disabled: props.disabled, 'data-loading': String(!!props.loading), 'data-icon': props.icon, 'data-color': props.color },
          props.label,
        ),
  }),
}
const modal = (props = {}, slots = {}) => mount(EditorModal, { props: { title: 'New page', open: true, ...props }, slots, global: { stubs } })
const button = (wrapper: VueWrapper, label: string) => wrapper.findAll('button').find((each) => each.text() === label)!

describe('EditorModal', () => {
  it('draws its title, the form in its body, and Cancel beside the button that confirms', () => {
    const wrapper = modal({ confirm: 'Create' }, { default: '<input name="name">' })
    expect(wrapper.find('[data-title]').attributes('data-title')).toBe('New page')
    expect(wrapper.find('form input[name="name"]').exists()).toBe(true)
    expect(wrapper.findAll('button').map((each) => each.text())).toEqual(['Cancel', 'Create'])
  })

  it('confirms when the form is sent, as Enter in it does, and its button belongs to that form', async () => {
    const wrapper = modal()
    expect(button(wrapper, 'Save').attributes('form')).toBe(wrapper.find('form').attributes('id'))
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('does not confirm while it is busy or held back, and stays open while busy', async () => {
    const busy = modal({ busy: true })
    await busy.find('form').trigger('submit')
    expect(busy.emitted('confirm')).toBeUndefined()
    expect(button(busy, 'Save').attributes('data-loading')).toBe('true')
    expect(busy.find('[data-title]').attributes('data-dismissible')).toBe('false')

    const held = modal({ disabled: true })
    await held.find('form').trigger('submit')
    expect(held.emitted('confirm')).toBeUndefined()
  })

  it('closes on Cancel', async () => {
    const wrapper = modal()
    await button(wrapper, 'Cancel').trigger('click')
    expect(wrapper.emitted('update:open')).toEqual([[false]])
  })

  it('puts actions of its own before Cancel', () => {
    const wrapper = modal({}, { actions: '<button>Copy</button>' })
    expect(wrapper.findAll('button').map((each) => each.text())).toEqual(['Copy', 'Cancel', 'Save'])
  })

  it('gives its confirm button the icon and colour it’s asked for, neutral and without one otherwise', () => {
    const plain = button(modal(), 'Save')
    expect([plain.attributes('data-icon'), plain.attributes('data-color')]).toEqual([undefined, 'neutral'])

    const upload = button(modal({ confirm: 'Import', confirmIcon: 'i-lucide-upload', confirmColor: 'primary' }), 'Import')
    expect([upload.attributes('data-icon'), upload.attributes('data-color')]).toEqual(['i-lucide-upload', 'primary'])
  })
})
