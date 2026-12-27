import { render } from 'vitest-browser-vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const card: Definition = { version: 2, id: 'card', root: { id: 'title', type: 'Text', props: { text: 'Ferry back on time' } } }

const kitTold = () => {
  const drew = vi.fn()
  return { drew, kit: { ...createKit(), library: { pick: () => 'card', load: async () => card, loadFor: async () => card, drew } } }
}

describe('a widget’s height, in a browser', () => {
  it('is told to its library as it’s drawn, with its width, so a skeleton for it can be as tall', async () => {
    const { drew, kit } = kitTold()
    const screen = await render(Widget, { props: { kit, definition: card }, container: document.body.appendChild(document.createElement('div')) })
    await expect.element(screen.getByText('Ferry back on time')).toBeVisible()
    const root = screen.container.querySelector<HTMLElement>('.w-root')!.getBoundingClientRect()
    await expect.poll(() => drew.mock.lastCall?.[0]).toBe('card')
    // A size observer and getBoundingClientRect can round a fraction of a pixel apart, as screens and fonts differ.
    const [, width, height] = drew.mock.lastCall!
    expect(width).toBeCloseTo(root.width, 1)
    expect(height).toBeCloseTo(root.height, 1)
  })

  it('isn’t told while the widget is drawn as a skeleton', async () => {
    const { drew, kit } = kitTold()
    const screen = await render(Widget, { props: { kit, definition: card, skeleton: true } })
    await expect.poll(() => screen.container.querySelector('[data-skeleton]')).toBeTruthy()
    expect(drew).not.toHaveBeenCalled()
  })
})
