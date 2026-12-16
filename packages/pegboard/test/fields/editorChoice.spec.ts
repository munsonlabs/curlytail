import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import EditorChoice from '@/components/fields/EditorChoice/EditorChoice.vue'
import type { EditorChoiceProps } from '@/components/fields/EditorChoice/scripts/EditorChoice.types'

interface MenuItem {
  label: string
  checked: boolean
  onSelect?: () => void
}

const OPTIONS = [
  { value: 'auto', label: 'Page', icon: 'i-page', tip: 'Follows the page' },
  { value: 'light', label: 'Light', icon: 'i-light' },
  { value: 'dark', label: 'Dark', icon: 'i-dark' },
]
// The base parts as plain elements: what's drawn, and what a click picks, is EditorChoice's own.
const stubs = {
  BaseTooltip: defineComponent({
    props: ['text'],
    setup:
      (props, { slots }) =>
      () =>
        h('span', { 'data-tip': props.text }, slots.default?.()),
  }),
  BaseButton: defineComponent({
    props: ['icon', 'label', 'variant'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, 'data-icon': props.icon, 'data-variant': props.variant }, props.label),
  }),
  BaseDropdownMenu: defineComponent({
    props: ['items'],
    setup:
      (props, { slots }) =>
      () =>
        h('div', { 'data-items': JSON.stringify(props.items) }, slots.default?.()),
  }),
}
const choice = (as: EditorChoiceProps['as'], extra = {}) =>
  mount(EditorChoice, { props: { items: OPTIONS, label: 'Preview', modelValue: 'light', as, ...extra }, global: { stubs } })

describe('EditorChoice', () => {
  it('as buttons: one each, the chosen one raised, a click picking it', async () => {
    const buttons = choice('buttons')
    const all = buttons.findAll('button')
    expect(all.map((b) => [b.attributes('aria-label'), b.attributes('aria-pressed'), b.attributes('data-variant')])).toEqual([
      ['Preview: Page', 'false', 'ghost'],
      ['Preview: Light', 'true', 'soft'],
      ['Preview: Dark', 'false', 'ghost'],
    ])
    expect(buttons.find('[data-tip]').attributes('data-tip')).toBe('Follows the page')
    await all[2].trigger('click')
    expect(buttons.emitted('update:modelValue')).toEqual([['dark']])
  })

  it('as a cycle: one button showing the chosen one, a click moving to the next, round to the first', async () => {
    const cycle = choice('cycle', { modelValue: 'dark' })
    const button = cycle.get('button')
    expect([button.attributes('data-icon'), button.attributes('aria-label')]).toEqual(['i-dark', 'Preview: Dark'])
    expect(cycle.get('[data-tip]').attributes('data-tip')).toBe('Dark: click for page')
    await button.trigger('click')
    expect(cycle.emitted('update:modelValue')).toEqual([['auto']])
  })

  it('as a menu: one button with its text, opening every option with the chosen one checked', () => {
    const menu = choice('menu', { text: '360' })
    expect(menu.findAll('button')).toHaveLength(1)
    expect([menu.get('button').text(), menu.get('button').attributes('data-icon')]).toEqual(['360', 'i-light'])
    const items = JSON.parse(menu.get('[data-items]').attributes('data-items')!)
    expect(items.map((i: MenuItem) => [i.label, i.checked])).toEqual([
      ['Page', false],
      ['Light', true],
      ['Dark', false],
    ])
  })
})

describe('an item turned', () => {
  const TURNED = [...OPTIONS.slice(0, 2), { value: 'side', label: 'On its side', icon: 'i-phone', turned: true }]

  it('marks its button turned, and its menu row, and no other', () => {
    const buttons = mount(EditorChoice, { props: { items: TURNED, label: 'Device', modelValue: 'side' }, global: { stubs } })
    expect(buttons.findAll('button').map((b) => b.classes('editor-choice-turned'))).toEqual([false, false, true])
    const menu = mount(EditorChoice, { props: { items: TURNED, label: 'Device', modelValue: 'side', as: 'menu' }, global: { stubs } })
    expect(menu.get('button').classes('editor-choice-turned')).toBe(true)
    const items = JSON.parse(menu.get('[data-items]').attributes('data-items')!)
    expect(items.map((i: { class?: string }) => i.class ?? null)).toEqual([null, null, 'editor-choice-turned'])
  })
})

describe('EditorChoicesMenu', () => {
  it('puts each choice in a group of its own, its chosen one checked, a pick going to its own choose', async () => {
    const { default: EditorChoicesMenu } = await import('@/components/fields/EditorChoice/EditorChoicesMenu.vue')
    const picked: [string, unknown][] = []
    const groups = [
      {
        items: [
          { value: 280, label: 'Small' },
          { value: 360, label: 'Medium' },
        ],
        value: 360,
        choose: (v: unknown) => picked.push(['width', v]),
      },
      { items: OPTIONS, value: 'dark', choose: (v: unknown) => picked.push(['scheme', v]) },
    ]
    let items: MenuItem[][] | undefined
    const BaseDropdownMenu = defineComponent({
      props: ['items'],
      setup:
        (props, { slots }) =>
        () => ((items = props.items), h('div', slots.default?.())),
    })
    mount(EditorChoicesMenu, { props: { groups, label: 'Width and light or dark', text: '360' }, global: { stubs: { ...stubs, BaseDropdownMenu } } })
    expect(items!.map((group) => group.map((i) => [i.label, i.checked]))).toEqual([
      [
        ['Small', false],
        ['Medium', true],
      ],
      [
        ['Page', false],
        ['Light', false],
        ['Dark', true],
      ],
    ])
    items![0][0].onSelect!()
    items![1][0].onSelect!()
    expect(picked).toEqual([
      ['width', 280],
      ['scheme', 'auto'],
    ])
  })
})
