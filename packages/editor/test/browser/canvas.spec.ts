import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { createKit, defineTheme } from '@curlytail/core'
import { card, kit, quote, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const frames = () => [...document.querySelectorAll<HTMLElement>('.editor-canvas-frame')]
const drawnWidth = (frame: HTMLElement) => Math.round(frame.querySelector('[data-widget]')!.getBoundingClientRect().width)
const pictured: Definition = {
  ...card,
  root: { ...card.root, children: [{ id: 'photo', type: 'Image', bind: { src: 'story.title', alt: 'story.title' } }] },
}
const label = (frame: HTMLElement) => frame.querySelector('.canvas-frame-label')?.textContent
async function showFrames(mode: string) {
  await page.getByRole('button', { name: 'Frames', exact: true }).click()
  await page.getByRole('button', { name: mode, exact: true }).click()
  await userEvent.keyboard('{Escape}')
}
const adaptive: Definition = { ...card, variants: [{ id: 'tight', when: { size: ['narrow'] }, overrides: { summary: { hidden: true } } }] }

describe('the canvas, in a browser', () => {
  it('draws one frame, on the sample the Sample popover picks', async () => {
    await mountEditor({ kit, widgets: [quote, card], samples })
    await expect.poll(() => frames().map(label)).toEqual(['Sample 1'])
    await page.getByRole('button', { name: 'Sample', exact: true }).click()
    await expect.element(page.getByText('Draw it with')).toBeVisible()
    expect(document.querySelector('.sample-popover')?.textContent).not.toContain('Which widget draws each')
    await page.getByRole('button', { name: 'Rail strike called off' }).click()
    await expect.poll(() => frames().map(label)).toEqual(['Rail strike called off'])
    await expect.element(page.getByRole('button', { name: 'Rail strike called off' })).toHaveAttribute('aria-pressed', 'true')
    expect(frames()[0]!.dataset.frameFocused).toBe('true')
  })

  it('offers in the Sample popover only the samples the widget takes', async () => {
    await mountEditor({ kit, widgets: [card, quote], samples })
    await page.getByRole('button', { name: 'Sample', exact: true }).click()
    await expect.element(page.getByText('Draw it with')).toBeVisible()
    expect([...document.querySelectorAll('.sample-popover button')].map((button) => button.textContent?.trim())).toEqual(['Rail strike called off'])
  })

  it('draws the widget on every sample it takes as Samples, each at the width picked, and one again as One', async () => {
    await mountEditor({ kit, widgets: [quote, card], samples })
    await expect.poll(() => frames().length).toBe(1)
    await showFrames('Samples')
    await expect.poll(() => frames().map(label)).toEqual(['Sample 1', 'Rail strike called off'])
    expect(frames().map(drawnWidth)).toEqual([360, 360])
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    await expect.poll(() => frames().map(drawnWidth)).toEqual([280, 280])
    await showFrames('One')
    await expect.poll(() => frames().length).toBe(1)
  })

  it('draws the sample at each width, light and dark, or bent into edge cases, as the Frames popover picks', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => frames().length).toBe(1)
    await showFrames('Widths')
    await expect.poll(() => frames().map(drawnWidth)).toEqual([280, 360, 520])
    await showFrames('Light and dark')
    await expect.poll(() => frames().map(label)).toEqual(['Light', 'Dark'])
    await showFrames('Edge cases')
    await expect.poll(() => frames().length).toBeGreaterThan(1)
  })

  it('says which variant each frame draws by its rules, at the width it’s drawn', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('base')
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    await expect.poll(() => frames()[0]?.dataset.frameVariant).toBe('tight')
    expect(frames()[0]!.querySelector('[data-node-id="summary"]')).toBeNull()
  })

  it('drags the focused frame’s edge to any width, the width said and the variants following, and the arrow keys nudge it', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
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
    expect(frames()[0]!.querySelector('.editor-canvas-width')).toBeNull()
    edge().focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(273)
  })

  it('shows the width handles only while the frame is pointed at or one has focus', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
    const edge = () => document.querySelector<HTMLElement>('[data-frame-focused] .frame-edge[data-side="right"]')!
    await expect.poll(() => edge()).toBeTruthy()
    const away = page.elementLocator(document.querySelector('.tool-bar')!)
    await userEvent.hover(away)
    await expect.poll(() => getComputedStyle(edge()).opacity).toBe('0')
    await userEvent.hover(page.elementLocator(frames()[0]!.querySelector('.canvas-frame-paper')!))
    await expect.poll(() => getComputedStyle(edge()).opacity).toBe('1')
    await userEvent.hover(away)
    await expect.poll(() => getComputedStyle(edge()).opacity).toBe('0')
    edge().focus()
    await expect.poll(() => getComputedStyle(edge()).opacity).toBe('1')
    expect(Math.round(edge().getBoundingClientRect().height)).toBe(48)
  })

  it('snaps a dragged width onto where a size starts, unless Alt is held', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
    const edge = () => document.querySelector<HTMLElement>('[data-frame-focused] .frame-edge[data-side="right"]')!
    await expect.poll(() => edge()).toBeTruthy()
    const pointer = (type: string, target: EventTarget, clientX: number, altKey = false) =>
      target.dispatchEvent(new PointerEvent(type, { clientX, clientY: 0, button: 0, altKey, bubbles: true, cancelable: true }))
    pointer('pointerdown', edge(), 500)
    pointer('pointermove', window, 445)
    pointer('pointerup', window, 445)
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(300)
    pointer('pointerdown', edge(), 500)
    pointer('pointermove', window, 505, true)
    pointer('pointerup', window, 505, true)
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(305)
  })

  it('keeps the frame’s left edge in view as it’s dragged wider from there', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
    const edge = () => document.querySelector<HTMLElement>('[data-frame-focused] .frame-edge[data-side="left"]')!
    await expect.poll(() => edge()).toBeTruthy()
    const pointer = (type: string, target: EventTarget, clientX: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX, clientY: 0, button: 0, bubbles: true, cancelable: true }))
    pointer('pointerdown', edge(), 500)
    pointer('pointermove', window, 100)
    pointer('pointerup', window, 100)
    await expect.poll(() => drawnWidth(frames()[0]!)).toBe(760)
    const left = frames()[0]!.querySelector('.canvas-frame-paper')!.getBoundingClientRect().left
    expect(left).toBeGreaterThanOrEqual(0)
  })

  it('zooms about the point under the pointer once the frame is bigger than the canvas, the point staying where it was', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => frames().length).toBe(1)
    const canvas = document.querySelector<HTMLElement>('.editor-canvas')!
    const wheel = (deltaY: number, clientX: number, clientY: number) =>
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY, ctrlKey: true, cancelable: true, bubbles: true, clientX, clientY }))
    wheel(-150, 400, 300)
    await expect.poll(() => document.querySelector('.preview-bar-zoom')?.textContent?.trim()).toBe('300%')
    await expect.poll(() => canvas.scrollWidth > canvas.clientWidth).toBe(true)
    const paper = () => frames()[0]!.querySelector('.canvas-frame-paper')!.getBoundingClientRect()
    const at = { x: 400, y: paper().top + 20 }
    const along = () => (at.x - paper().left) / paper().width
    const before = along()
    wheel(10, at.x, at.y)
    await expect.poll(() => document.querySelector('.preview-bar-zoom')?.textContent?.trim()).toBe('271%')
    await expect.poll(() => Math.abs(along() - before)).toBeLessThan(0.01)
  })

  it('wraps frames that don’t fit one row onto more, every one within the canvas once fitted', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await showFrames('Widths')
    await expect.poll(() => frames().length).toBe(3)
    const tops = () => new Set(frames().map((frame) => Math.round(frame.getBoundingClientRect().top))).size
    await expect.poll(tops).toBeGreaterThan(1)
    await userEvent.keyboard('{Shift>}!{/Shift}')
    const view = document.querySelector('.editor-canvas')!.getBoundingClientRect()
    await expect
      .poll(() => frames().every((frame) => frame.getBoundingClientRect().left >= view.left && frame.getBoundingClientRect().right <= view.right))
      .toBe(true)
    expect(tops()).toBeGreaterThan(1)
  })

  it('tags each frame with only what isn’t as picked: a width other than the one chosen, the variant it draws', async () => {
    await mountEditor({ kit, widgets: [adaptive], samples })
    await expect.poll(() => frames().length).toBe(1)
    expect(frames()[0]!.querySelector('.editor-canvas-width')).toBeNull()
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    const variant = () => frames()[0]!.querySelector<HTMLElement>('.editor-canvas-variant')
    await expect.poll(() => variant()?.textContent).toContain('tight')
    expect(getComputedStyle(variant()!).color).not.toBe(getComputedStyle(frames()[0]!.querySelector('.canvas-frame-meta')!).color)
    await showFrames('Widths')
    await expect.poll(() => frames().map(label)).toEqual(['Narrow · 280px', 'Medium · 360px', 'Wide · 520px'])
    expect(frames().some((frame) => frame.querySelector('.editor-canvas-width'))).toBe(false)
  })

  it('keeps each frame’s tag the same size on screen at any zoom', async () => {
    await mountEditor({ kit, widgets: [quote], samples })
    await expect.poll(() => frames().length).toBe(1)
    const tag = () => frames()[0]!.querySelector<HTMLElement>('.canvas-frame-tag')!
    const onScreen = () => ({ height: Math.round(tag().getBoundingClientRect().height), font: getComputedStyle(tag()).fontSize })
    const before = onScreen()
    const paperWidth = frames()[0]!.querySelector('.canvas-frame-paper')!.getBoundingClientRect().width
    document
      .querySelector('.editor-canvas')!
      .dispatchEvent(new WheelEvent('wheel', { deltaY: -60, ctrlKey: true, cancelable: true, bubbles: true, clientX: 400, clientY: 300 }))
    await expect.poll(() => document.querySelector('.preview-bar-zoom')?.textContent?.trim()).toBe('182%')
    await expect.poll(() => frames()[0]!.querySelector('.canvas-frame-paper')!.getBoundingClientRect().width).toBeGreaterThan(paperWidth * 1.5)
    expect(onScreen()).toEqual(before)
  })

  it('stands a placeholder in for a block that drew nothing while picking, saying why, and none while trying', async () => {
    await mountEditor({ kit, widgets: [pictured], samples: [{ type: 'article' }] })
    const placeholder = page.getByText('story.title is empty here')
    await expect.element(placeholder).toBeVisible()
    expect(placeholder.element().closest('[data-node-id]')?.getAttribute('data-node-id')).toBe('photo')
    await page.getByRole('button', { name: 'Try', exact: true }).click()
    await expect.element(placeholder).not.toBeInTheDocument()
  })

  it('draws with the kit’s theme picked in the Frames popover, offered when it has more than one', async () => {
    const themed = createKit({
      sources: Object.values(kit.sources),
      themes: [
        defineTheme({ id: 'harbour', label: 'Harbour', values: { accent: 'rgb(15, 118, 110)' } }),
        defineTheme({ id: 'paper', label: 'Paper', values: { accent: 'rgb(200, 30, 30)' } }),
      ],
    })
    await mountEditor({ kit: themed, widgets: [card], samples })
    const accent = () => getComputedStyle(frames()[0]!.querySelector<HTMLElement>('[data-widget]')!).getPropertyValue('--w-accent').trim()
    await expect.poll(accent).toBe('rgb(15, 118, 110)')
    await page.getByRole('button', { name: 'Frames', exact: true }).click()
    await expect.element(page.getByText('Kit theme')).toBeVisible()
    await page.getByRole('combobox', { name: 'Kit theme' }).click()
    await page.getByRole('option', { name: 'Paper' }).click()
    await expect.poll(accent).toBe('rgb(200, 30, 30)')
  })
})
