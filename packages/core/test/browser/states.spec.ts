import { render } from 'vitest-browser-vue'
import { userEvent } from 'vite-plus/test/browser'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const kit = createKit({ sources: [] })

const save: Definition = {
  version: 2,
  id: 'save-card',
  root: {
    id: 'save',
    type: 'Button',
    props: { label: 'Save' },
    style: { color: 'rgb(0, 0, 0)' },
    hover: { color: 'rgb(255, 0, 0)' },
    focus: { 'box-shadow': 'rgb(0, 0, 255) 0px 0px 0px 3px' },
  },
}

const colorOf = (element: Element) => getComputedStyle(element).color

// What a state changes is checked, not its transition: under load the colour would be read part way through it.
const noTransitions = Object.assign(document.createElement('style'), { textContent: '.w-stateful { transition: none !important }' })
document.head.append(noTransitions)

describe('a node’s states, in a browser', () => {
  it('change its look on hover through CSS, and back when the pointer leaves', async () => {
    const screen = await render(Widget, { props: { kit, definition: save } })
    const button = screen.getByRole('button', { name: 'Save' })
    expect(colorOf(button.element())).toBe('rgb(0, 0, 0)')
    // Pointed at again each try: under load the pointer can land before the widget has settled.
    const hovered = async () => (await userEvent.hover(button), colorOf(button.element()))
    const unhovered = async () => (await userEvent.unhover(button), colorOf(button.element()))
    await expect.poll(hovered).toBe('rgb(255, 0, 0)')
    await expect.poll(unhovered).toBe('rgb(0, 0, 0)')
  })

  it('change its look when the keyboard focuses it', async () => {
    const screen = await render(Widget, { props: { kit, definition: save } })
    const button = screen.getByRole('button', { name: 'Save' })
    // WebKit doesn't tab to buttons, so a key is pressed for the keyboard to be what's focusing, then it's focused.
    await userEvent.keyboard('{Shift}')
    ;(button.element() as HTMLElement).focus()
    await expect.poll(() => getComputedStyle(button.element()).boxShadow).toBe('rgb(0, 0, 255) 0px 0px 0px 3px')
  })
})
