import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'
import PromptField from '@/components/ai/PromptField/PromptField.vue'
import PromptSuggestions from '@/components/ai/PromptSuggestions/PromptSuggestions.vue'
import { isSendKey, suggestionItems } from '@/utils/prompt'
import type { PromptSuggestion } from '@/types/ai'

const field = (tag: string) =>
  defineComponent({
    props: ['modelValue', 'disabled'],
    emits: ['update:modelValue'],
    setup:
      (props, { attrs, emit }) =>
      () =>
        h(tag, {
          ...attrs,
          value: props.modelValue,
          disabled: props.disabled,
          onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value),
        }),
  })
const stubs = {
  BaseIcon: defineComponent({ props: ['name'], setup: (props) => () => h('i', { 'data-icon': props.name }) }),
  BaseTextarea: field('textarea'),
  BaseInput: field('input'),
  BaseButton: defineComponent({
    props: ['label', 'disabled'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, disabled: props.disabled }, props.label),
  }),
}
// As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
const mountField = (props: Record<string, unknown> = {}, slots = {}) =>
  mount(PromptField as Component, { props, slots, global: { stubs }, attachTo: document.body })
const press = (wrapper: VueWrapper, init?: KeyboardEventInit) => wrapper.find('textarea').trigger('keydown', { key: 'Enter', ...init })

describe('isSendKey', () => {
  it('is ⌘↵ or Ctrl+↵, and not Enter alone or while composing', () => {
    expect(isSendKey({ key: 'Enter', metaKey: true, ctrlKey: false, isComposing: false })).toBe(true)
    expect(isSendKey({ key: 'Enter', metaKey: false, ctrlKey: true, isComposing: false })).toBe(true)
    expect(isSendKey({ key: 'Enter', metaKey: false, ctrlKey: false, isComposing: false })).toBe(false)
    expect(isSendKey({ key: 'Enter', metaKey: true, ctrlKey: false, isComposing: true })).toBe(false)
  })
})

describe('suggestionItems', () => {
  it('gives a string the icon, and keeps a suggestion’s own', () => {
    expect(suggestionItems(['Dark mode', { text: 'Scores', icon: 'i-lucide-trophy' }, { text: 'Quote' }], 'i-spark')).toEqual([
      { text: 'Dark mode', icon: 'i-spark' },
      { text: 'Scores', icon: 'i-lucide-trophy' },
      { text: 'Quote', icon: 'i-spark' },
    ])
  })
  it('throws for a suggestion with no text, a programmer’s mistake', () => {
    expect(() => suggestionItems([{ icon: 'i-spark' } as PromptSuggestion], 'i-spark')).toThrow('[pegboard]')
  })
})

describe('PromptField', () => {
  it('sends what’s typed, trimmed, with ⌘↵, and clears it', async () => {
    const prompt = mountField({ modelValue: '  a card for scores ', 'onUpdate:modelValue': (text: string) => prompt.setProps({ modelValue: text }) })
    await press(prompt, { metaKey: true })
    expect(prompt.emitted('send')).toEqual([['a card for scores']])
    expect(prompt.props('modelValue')).toBe('')
  })

  it('keeps what was sent when told to, and sends nothing with Enter alone', async () => {
    const prompt = mountField({ modelValue: 'a card', keep: true })
    await press(prompt, {})
    expect(prompt.emitted('send')).toBeUndefined()
    await prompt.find('form').trigger('submit')
    expect(prompt.emitted('send')).toEqual([['a card']])
    expect(prompt.emitted('update:modelValue')).toBeUndefined()
  })

  it('sends nothing empty, disabled, locked or while it runs', async () => {
    for (const props of [
      { modelValue: '   ' },
      { modelValue: 'a', disabled: true },
      { modelValue: 'a', locked: true },
      { modelValue: 'a', running: true },
    ]) {
      const prompt = mountField(props)
      await press(prompt, { ctrlKey: true })
      expect(prompt.emitted('send')).toBeUndefined()
    }
  })

  it('lets the parent hear a key first, and doesn’t send one it handled', async () => {
    const prompt = mountField({ modelValue: 'a card', onKeydown: (event: KeyboardEvent) => event.preventDefault() })
    await press(prompt, { metaKey: true })
    expect(prompt.emitted('keydown')).toHaveLength(1)
    expect(prompt.emitted('send')).toBeUndefined()
  })

  it('is Stop while it runs, and says so', async () => {
    const prompt = mountField({ modelValue: 'a card', running: true, action: 'Make it' })
    expect(prompt.find('button').text()).toBe('Stop')
    await prompt.find('button').trigger('click')
    expect(prompt.emitted('stop')).toHaveLength(1)
  })

  it('names its button and field, and its send button is off until there’s something to send', async () => {
    const prompt = mountField({ action: 'Make it', label: 'What to make' })
    expect(prompt.find('textarea').attributes('aria-label')).toBe('What to make')
    expect(prompt.find('button').text()).toBe('Make it')
    expect(prompt.find('button').attributes('disabled')).toBeDefined()
    await prompt.setProps({ modelValue: 'a card' })
    expect(prompt.find('button').attributes('disabled')).toBeUndefined()
  })

  it('is one line when `single`, its icon replaced by `#lead`, with its slots where they say', () => {
    const prompt = mountField(
      { single: true, variant: 'inline' },
      {
        lead: '<b class="lead" />',
        head: '<p class="head" />',
        before: '<img class="before" alt="" />',
        foot: '<span class="foot" />',
        after: '<p class="after" />',
      },
    )
    expect(prompt.find('input').exists()).toBe(true)
    expect(prompt.find('[data-icon]').exists()).toBe(false)
    const order = [...prompt.element.querySelectorAll('.head, .lead, .before, input, .foot, .after')].map((el) => el.className || el.tagName)
    expect(order).toEqual(['head', 'lead', 'before', 'prompt-field-input', 'foot', 'after'])
    expect(prompt.find('.ai-ring').exists()).toBe(true)
  })

  it('takes images pasted or dropped on it when it takes them, leaving text and other files to paste as ever', async () => {
    const picture = new File(['png'], 'design.png', { type: 'image/png' })
    const notes = new File(['words'], 'notes.txt', { type: 'text/plain' })
    const prompt = mountField({ takesImages: true })
    await prompt.find('form').trigger('paste', { clipboardData: { files: [picture, notes] } })
    await prompt.find('form').trigger('drop', { dataTransfer: { files: [notes] } })
    await prompt.find('form').trigger('drop', { dataTransfer: { files: [picture] } })
    expect(prompt.emitted('images')).toEqual([[[picture]], [[picture]]])
    const plain = mountField()
    await plain.find('form').trigger('paste', { clipboardData: { files: [picture] } })
    const running = mountField({ takesImages: true, running: true })
    await running.find('form').trigger('drop', { dataTransfer: { files: [picture] } })
    expect([plain.emitted('images'), running.emitted('images')]).toEqual([undefined, undefined])
  })

  it('dashes its edge while files are dragged over it, when it takes images', async () => {
    const prompt = mountField({ takesImages: true })
    await prompt.find('form').trigger('dragover', { dataTransfer: { types: ['Files'] } })
    expect(prompt.find('form').attributes('data-dropping')).toBe('true')
    await prompt.find('form').trigger('dragleave')
    expect(prompt.find('form').attributes('data-dropping')).toBeUndefined()
  })

  it('focuses its field when asked', async () => {
    const prompt = mountField()
    await prompt.vm.focus()
    expect(document.activeElement).toBe(prompt.find('textarea').element)
  })
})

describe('PromptSuggestions', () => {
  it('picks a suggestion’s text, each with its icon', async () => {
    const row = mount(PromptSuggestions, { props: { items: ['Dark mode', { text: 'Scores', icon: 'i-lucide-trophy' }] }, global: { stubs } })
    expect(row.attributes('role')).toBe('group')
    expect(row.findAll('[data-icon]').map((icon) => icon.attributes('data-icon'))).toEqual(['i-lucide-sparkles', 'i-lucide-trophy'])
    await row.findAll('button')[1].trigger('click')
    expect(row.emitted('pick')).toEqual([['Scores']])
  })
})
