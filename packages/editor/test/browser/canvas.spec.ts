import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { card, kit, quote, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

const frames = () => [...document.querySelectorAll<HTMLElement>('.studio-canvas-frame')]
const drawnWidth = (frame: HTMLElement) => Math.round(frame.querySelector('[data-widget]')!.getBoundingClientRect().width)
const pictured: Definition = {
  ...card,
  root: { ...card.root, children: [{ id: 'photo', type: 'Image', bind: { src: 'story.title', alt: 'story.title' } }] },
}
const adaptive: Definition = { ...card, variants: [{ id: 'tight', when: { size: ['narrow'] }, overrides: { summary: { hidden: true } } }] }

describe('the canvas, in a browser', () => {
  it('draws the widget on every sample it takes, each at the width picked', async () => {
    await mountStudio({ kit, widgets: [quote, card], samples })
    await expect.poll(() => frames().length).toBe(2)
    expect(frames().map(drawnWidth)).toEqual([360, 360])
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    await expect.poll(() => frames().map(drawnWidth)).toEqual([280, 280])
  })

  it('says which variant each frame draws by its rules, at the width it’s drawn', async () => {
    await mountStudio({ kit, widgets: [adaptive], samples })
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('base')
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('tight')
    expect(frames()[0]!.querySelector('[data-node-id="summary"]')).toBeNull()
  })

  it('drags the focused frame’s edge to any width, the width said and the variants following, and the arrow keys nudge it', async () => {
    await mountStudio({ kit, widgets: [adaptive], samples })
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('base')
    const edge = () => document.querySelector<HTMLElement>('[data-frame-focused] .frame-edge[data-side="right"]')!
    const pointer = (type: string, target: EventTarget, clientX: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX, clientY: 0, button: 0, bubbles: true, cancelable: true }))
    pointer('pointerdown', edge(), 500)
    pointer('pointermove', window, 400)
    pointer('pointerup', window, 403)
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(263)
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('tight')
    expect(document.querySelector('.viewport-bar-width')?.textContent).toBe('263')
    expect(frames()[0]!.querySelector('.canvas-frame-meta')?.textContent).toContain('263')
    edge().focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(273)
  })

  it('zooms about the point under the pointer, which stays where it was', async () => {
    await mountStudio({ kit, widgets: [quote], samples })
    await expect.poll(() => frames().length).toBe(2)
    const paper = frames()[1]!.querySelector('.canvas-frame-paper')!
    const canvas = document.querySelector('.studio-canvas')!
    const before = paper.getBoundingClientRect()
    const at = { clientX: before.x, clientY: before.y }
    canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -60, ctrlKey: true, cancelable: true, bubbles: true, ...at }))
    await expect.poll(() => document.querySelector('.studio-zoom')?.textContent?.trim()).toBe('182%')
    await expect
      .poll(() => {
        const after = paper.getBoundingClientRect()
        return Math.max(Math.abs(after.x - before.x), Math.abs(after.y - before.y))
      })
      .toBeLessThan(2)
  })

  it('stands a placeholder in for a block that drew nothing while picking, saying why, and none while trying', async () => {
    await mountStudio({ kit, widgets: [pictured], samples: [{ type: 'article' }] })
    const placeholder = page.getByText('story.title is empty here')
    await expect.element(placeholder).toBeVisible()
    expect(placeholder.element().closest('[data-node-id]')?.getAttribute('data-node-id')).toBe('photo')
    await page.getByRole('button', { name: 'Pointer: Try' }).click()
    await expect.element(placeholder).not.toBeInTheDocument()
  })
})
