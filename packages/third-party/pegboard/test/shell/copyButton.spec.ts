import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import CopyButton from '@/components/shell/CopyButton/CopyButton.vue'

const failed = vi.fn()
vi.mock('@/composables/useNotify', () => ({ useNotify: () => ({ failing: () => failed }) }))

const stubs = {
  BaseButton: defineComponent({
    props: ['label', 'icon'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, 'data-icon': props.icon }, props.label),
  }),
}
const writeText = vi.fn()
beforeEach(() => {
  vi.useFakeTimers()
  writeText.mockReset().mockResolvedValue(undefined)
  failed.mockReset()
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
})
afterEach(() => vi.useRealTimers())

describe('CopyButton', () => {
  it('copies its text and says so in place, with a check, for a while', async () => {
    const button = mount(CopyButton, { props: { text: '{ "id": "card" }' }, global: { stubs } })
    expect([button.text(), button.attributes('data-icon')]).toEqual(['Copy', 'i-lucide-copy'])
    await button.trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith('{ "id": "card" }')
    expect([button.text(), button.attributes('data-icon')]).toEqual(['Copied', 'i-lucide-check'])
    expect(button.emitted('copied')).toEqual([['{ "id": "card" }']])
    vi.advanceTimersByTime(2000)
    await flushPromises()
    expect(button.text()).toBe('Copy')
  })

  it('copies what a function gives when it’s clicked', async () => {
    let id = 'card'
    const button = mount(CopyButton, { props: { text: () => id }, global: { stubs } })
    id = 'hero'
    await button.trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith('hero')
  })

  it('as only an icon, is named by its label, then by what it says once copied', async () => {
    const button = mount(CopyButton, { props: { text: 'x', label: 'Copy the id', iconOnly: true }, global: { stubs } })
    expect([button.text(), button.attributes('aria-label')]).toEqual(['', 'Copy the id'])
    await button.trigger('click')
    await flushPromises()
    expect(button.attributes('aria-label')).toBe('Copied')
  })

  it('says why when the browser won’t copy, and stays as it was', async () => {
    const refused = new Error('Not allowed.')
    writeText.mockRejectedValue(refused)
    const button = mount(CopyButton, { props: { text: 'x' }, global: { stubs } })
    await button.trigger('click')
    await flushPromises()
    expect(failed).toHaveBeenCalledWith(refused)
    expect([button.text(), button.emitted('copied')]).toEqual(['Copy', undefined])
  })
})
