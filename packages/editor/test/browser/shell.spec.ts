import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { definePlugin, useStudio } from '@curlytail/editor'
import type { Studio } from '@curlytail/editor'
import { BaseButton, EditorPill } from '@curlytail/pegboard'
import { card, kit, quote, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

const topBars = () =>
  [...document.querySelectorAll<HTMLElement>('[data-top-bar]')]
    .map((bar) => bar.getBoundingClientRect())
    .toSorted((one, other) => one.left - other.left)
const span = (rect: DOMRect) => `${rect.left.toFixed(2)}–${rect.right.toFixed(2)} at ${rect.top.toFixed(2)}`
// Why the top's bars aren't side by side, their tops level to the pixel (a browser may place them a fraction apart) and
// all within the top's room, with where each is and how far the studio folded, so a failure says; '' when they are.
const offRow = () => {
  const bars = topBars()
  const room = document.querySelector('.studio-top')!.getBoundingClientRect()
  const problems = [
    ...(bars.length < 2 ? ['fewer than two bars'] : []),
    ...bars.flatMap((bar, at) => (at > 0 && bar.left < bars[at - 1]!.right ? [`bar ${at} overlaps the one before`] : [])),
    ...bars.flatMap((bar, at) => (Math.abs(bar.top - bars[0]!.top) >= 1 ? [`bar ${at} is on another row`] : [])),
    ...bars.flatMap((bar, at) => (bar.left < room.left - 0.5 || bar.right > room.right + 0.5 ? [`bar ${at} is outside the top`] : [])),
  ]
  if (!problems.length) return ''
  return `${problems.join(', ')}; bars ${bars.map(span).join(', ')}; the top ${span(room)}; compact ${studio?.compact}`
}
// A pill of its own beside the width, and a button at the end of the toolbar, its label gone once compact: an app's own.
const Ask = () => h(EditorPill, { 'data-top-bar': '' }, () => h(BaseButton, { icon: 'i-lucide-sparkles', 'aria-label': 'Ask' }))
// The studio the button's drawn in, for offRow to say how far it folded.
let studio: Studio | undefined
const Send = defineComponent(() => {
  studio = useStudio()
  return () => h(BaseButton, { icon: 'i-lucide-send', label: studio!.compact >= 6 ? undefined : 'Send it', 'aria-label': 'Send it' })
})
const crowded = definePlugin({ name: 'crowded', top: [Ask], toolbar: [Send] })
const jsonButton = () => document.querySelector<HTMLElement>('[data-panel-button="json"]')

afterEach(() => page.viewport(1280, 800))

describe('the shell, in a browser', () => {
  it('folds its bars a step at a time as the window narrows, never onto a second row', async () => {
    await page.viewport(1280, 800)
    await mountStudio({ kit, widgets: [card, quote], samples, plugins: [crowded] })
    await expect.element(page.getByRole('button', { name: 'Light or dark: Dark' })).toBeVisible()
    await expect.poll(offRow).toBe('')
    const named = (start: string) => document.querySelectorAll(`[data-top-bar] [aria-label^="${start}"]`).length
    for (const width of [900, 700, 560, 460, 390, 360, 320]) {
      await page.viewport(width, 800)
      // The studio folds again a frame after the window narrows, which a loaded runner can hold off for seconds.
      await expect.poll(offRow, { message: `at ${width}px`, timeout: 15_000 }).toBe('')
      // The three width buttons and the three for light or dark are a menu or two by then, or in ⋯.
      if (width > 460) continue
      expect(named('Width')).toBeLessThanOrEqual(1)
      expect(named('Light or dark:')).toBeLessThanOrEqual(1)
    }
    if (!named('Width')) {
      await page.getByRole('button', { name: 'More' }).click()
      await expect.element(page.getByRole('menuitemcheckbox', { name: 'Narrow' })).toBeInTheDocument()
    }
  })

  it('opens and closes a panel from its button and its key', async () => {
    await mountStudio({ kit, widgets: [card], samples })
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('true')
    await userEvent.keyboard('j')
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('false')
    jsonButton()!.click()
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('true')
  })

  it('floats its panels over the canvas when they’d leave it less than 520px, rather than squeeze it', async () => {
    await page.viewport(1280, 800)
    const { screen } = await mountStudio({ kit, widgets: [card], samples })
    const room = () => screen.container.querySelector<HTMLElement>('.studio-canvas-room')!.style.insetInlineEnd
    await expect.poll(room).not.toBe('0px')
    await page.viewport(820, 800)
    await expect.poll(room).toBe('0px')
  })

  it('on a phone, brings up one panel at a time in a sheet, and keeps the layout for a wider screen', async () => {
    await page.viewport(390, 800)
    await mountStudio({ kit, widgets: [card], samples })
    expect(document.querySelector('[data-dock-side]')).toBeNull()
    await page.getByRole('button', { name: 'Panels' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'JSON' }).click()
    await expect.element(page.getByRole('textbox', { name: 'The widget as JSON' })).toBeVisible()
    await page.viewport(1280, 800)
    await expect.poll(() => document.querySelectorAll('[data-dock-side="end"] .dock-group-title').length).toBe(2)
  })

  it('remembers where its panels are, and which are open, in this browser', async () => {
    const first = await mountStudio({ kit, widgets: [card], samples })
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('true')
    jsonButton()!.click()
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('false')
    await first.screen.unmount()
    await mountStudio({ kit, widgets: [card], samples })
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('false')
  })

  it('switches between Simple and Full from the toolbar, Simple leaving out when it draws and the JSON, and remembers it', async () => {
    const first = await mountStudio({ kit, widgets: [card], samples })
    await expect.element(page.getByRole('button', { name: 'When it draws' })).toBeVisible()
    await page.getByRole('radio', { name: 'Simple' }).click()
    await expect.poll(() => document.querySelector('.preview-bar-match')).toBeNull()
    expect(jsonButton()).toBeNull()
    await first.screen.unmount()
    await mountStudio({ kit, widgets: [card], samples })
    await expect.element(page.getByRole('radio', { name: 'Simple' })).toBeChecked()
    expect(document.querySelector('.preview-bar-match')).toBeNull()
  })
})
