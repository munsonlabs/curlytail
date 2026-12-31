import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { definePlugin, useEditor } from '@curlytail/editor'
import type { Editor } from '@curlytail/editor'
import { BaseButton } from '@curlytail/pegboard'
import type { Definition } from '@curlytail/core'
import { card, kit, quote, samples } from '../fixtures'
import { mountEditor, panelLabels, panelShown, togglePanel } from './mountEditor'

const topBars = () =>
  [...document.querySelectorAll<HTMLElement>('[data-top-bar]')]
    .map((bar) => bar.getBoundingClientRect())
    .toSorted((one, other) => one.left - other.left)
const span = (rect: DOMRect) => `${rect.left.toFixed(2)}–${rect.right.toFixed(2)} at ${rect.top.toFixed(2)}`
// Why the top's bars aren't side by side, their tops level to the pixel (a browser may place them a fraction apart) and
// all within the top's room, with where each is and how far the editor folded, so a failure says; '' when they are.
const offRow = () => {
  const bars = topBars()
  const room = document.querySelector('.curlytail-editor-top')!.getBoundingClientRect()
  const problems = [
    ...(bars.length < 2 ? ['fewer than two bars'] : []),
    ...bars.flatMap((bar, at) => (at > 0 && bar.left < bars[at - 1]!.right ? [`bar ${at} overlaps the one before`] : [])),
    ...bars.flatMap((bar, at) => (Math.abs(bar.top - bars[0]!.top) >= 1 ? [`bar ${at} is on another row`] : [])),
    ...bars.flatMap((bar, at) => (bar.left < room.left - 0.5 || bar.right > room.right + 0.5 ? [`bar ${at} is outside the top`] : [])),
  ]
  if (!problems.length) return ''
  return `${problems.join(', ')}; bars ${bars.map(span).join(', ')}; the top ${span(room)}; compact ${editor?.compact}`
}
// A button at the end of the toolbar, its label gone once compact: an app's own.
// The editor the button's drawn in, for offRow to say how far it folded.
let editor: Editor | undefined
const Send = defineComponent(() => {
  editor = useEditor()
  return () => h(BaseButton, { icon: 'i-lucide-send', label: editor!.compact >= 5 ? undefined : 'Send it', 'aria-label': 'Send it' })
})
const crowded = definePlugin({ name: 'crowded', toolbar: [Send] })

afterEach(() => page.viewport(1280, 800))

describe('the shell, in a browser', () => {
  it('folds its bars a step at a time as the window narrows, never onto a second row', async () => {
    await page.viewport(1280, 800)
    await mountEditor({ kit, widgets: [card, quote], samples, plugins: [crowded] })
    await expect.element(page.getByRole('button', { name: 'Light or dark: Dark' })).toBeVisible()
    await expect.poll(offRow).toBe('')
    const named = (start: string) => document.querySelectorAll(`[data-top-bar] [aria-label^="${start}"]`).length
    for (const width of [900, 700, 560, 460, 390, 360, 320]) {
      await page.viewport(width, 800)
      // The editor folds again a frame after the window narrows, which a loaded runner can hold off for seconds.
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

  it('opens and closes a panel from the Panels menu and its key', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(true)
    await userEvent.keyboard('j')
    await expect.poll(() => panelShown('json')).toBe(false)
    await togglePanel('JSON')
    await expect.poll(() => panelShown('json')).toBe(true)
  })

  it('draws the canvas over the whole window, its dots the only ones, the frames and the bottom bar centred clear of a docked panel', async () => {
    await page.viewport(1280, 800)
    const { screen } = await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(true)
    const dotted = () =>
      [...screen.container.querySelectorAll<HTMLElement>('*')].filter((element) =>
        getComputedStyle(element).backgroundImage.includes('radial-gradient'),
      )
    expect(dotted().map((element) => element.className)).toEqual([expect.stringContaining('editor-canvas')])
    const canvas = screen.container.querySelector<HTMLElement>('.editor-canvas')!.getBoundingClientRect()
    expect([canvas.left, canvas.top, canvas.width, canvas.height]).toEqual([0, 0, 1280, 800])
    const json = document.querySelector('[data-dock-side="end"]')!.getBoundingClientRect()
    const centreOf = () => {
      const frame = document.querySelector('[data-frame-focused]')!.getBoundingClientRect()
      return frame.left + frame.width / 2
    }
    await expect.poll(() => Math.abs(centreOf() - json.left / 2)).toBeLessThan(24)
    const bar = document.querySelector('[data-bottom-bar]')!.getBoundingClientRect()
    expect(Math.abs(bar.left + bar.width / 2 - centreOf())).toBeLessThan(24)
  })

  it('floats its panels over the canvas when they’d leave it less than 520px, the frames centred on the window', async () => {
    await page.viewport(820, 800)
    await mountEditor({ kit, widgets: [card], samples })
    const frame = () => document.querySelector('[data-frame-focused]')!.getBoundingClientRect()
    await expect.poll(() => Math.abs(frame().left + frame().width / 2 - 410)).toBeLessThan(24)
  })

  it('on a phone, brings up one panel at a time in a sheet, and keeps the layout for a wider screen', async () => {
    await page.viewport(390, 800)
    await mountEditor({ kit, widgets: [card], samples })
    expect(document.querySelector('[data-dock-side]')).toBeNull()
    await page.getByRole('button', { name: 'Panels' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'JSON' }).click()
    await expect.element(page.getByRole('textbox', { name: 'The widget as JSON' })).toBeVisible()
    await page.viewport(1280, 800)
    await expect
      .poll(() => [...document.querySelectorAll('[data-dock-side="end"] .dock-group-title')].map((title) => title.textContent))
      .toEqual(['JSON'])
  })

  it('lists the panels taking turns in one dock as one choice, between lines, and the rest each ticked', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await page.getByRole('button', { name: 'Panels', exact: true }).click()
    const rows = () =>
      [...document.querySelectorAll('[role="menuitemradio"], [role="menuitemcheckbox"]')].map(
        (row) => `${row.getAttribute('role') === 'menuitemradio' ? 'one of' : 'ticked'} ${row.querySelector('[data-slot="itemLabel"]')?.textContent}`,
      )
    await expect.poll(rows).toEqual(['one of Theme', 'one of Icons', 'one of Data', 'ticked JSON'])
    await page.getByRole('menuitemradio', { name: /^Data/ }).click()
    await expect.poll(() => page.getByRole('menuitemradio', { name: /^Data/ }).element().getAttribute('aria-checked')).toBe('true')
    expect(
      page
        .getByRole('menuitemradio', { name: /^Theme/ })
        .element()
        .getAttribute('aria-checked'),
    ).toBe('false')
    await userEvent.keyboard('{Escape}')
  })

  it('remembers where its panels are, and which are open, in this browser', async () => {
    const first = await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(true)
    await togglePanel('JSON')
    await expect.poll(() => panelShown('json')).toBe(false)
    await first.screen.unmount()
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(false)
  })

  it('switches between Simple and Full from the toolbar, Simple leaving out when it draws and the JSON, and remembers it', async () => {
    const first = await mountEditor({ kit, widgets: [card], samples })
    await expect.element(page.getByRole('button', { name: 'When it draws' })).toBeVisible()
    await page.getByRole('radio', { name: 'Simple' }).click()
    await expect.poll(() => document.querySelector('.preview-bar-match')).toBeNull()
    expect(await panelLabels()).not.toContain('JSON')
    await first.screen.unmount()
    await mountEditor({ kit, widgets: [card], samples })
    await expect.element(page.getByRole('radio', { name: 'Simple' })).toBeChecked()
    expect(document.querySelector('.preview-bar-match')).toBeNull()
  })

  it('offers a component’s own props from the bottom bar, only while a component is open and only in Full', async () => {
    const teaser: Definition = {
      version: 2,
      id: 'teaser',
      kind: 'component',
      props: { title: { type: 'string' } },
      root: { id: 'line', type: 'Text', bind: { text: 'props.title' } },
    }
    const propsButton = () => page.getByRole('button', { name: 'Its props', exact: true })
    await mountEditor({ kit, widgets: [card, teaser], samples })
    await expect.element(page.getByRole('button', { name: 'When it draws' })).toBeVisible()
    await expect.element(propsButton()).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('option', { name: /^teaser/ }).click()
    await expect.element(propsButton()).toBeVisible()
    await propsButton().click()
    await expect.element(page.getByText('What each use of it is given, read inside as props.<name>')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('radio', { name: 'Simple' }).click()
    await expect.element(propsButton()).not.toBeInTheDocument()
  })

  it('lays the bottom bar out as Select or Try and the actions, then what’s drawn, the reader before the variant, the panels and the zoom', async () => {
    await mountEditor({ kit, widgets: [card], samples, context: { subscriber: true } })
    const bar = document.querySelector<HTMLElement>('[data-bottom-bar]')!
    const parts = () =>
      [...bar.querySelectorAll<HTMLElement>('button, [role="separator"]')].map((part) =>
        part.getAttribute('role') === 'separator' ? '|' : (part.getAttribute('aria-label') ?? ''),
      )
    await expect.poll(parts).toContain('Variant')
    const laidOut = parts()
    expect(laidOut.slice(0, laidOut.indexOf('|'))).toEqual(['Select', 'Try', 'Actions'])
    expect(laidOut.indexOf('Who’s reading')).toBeLessThan(laidOut.indexOf('Variant'))
    const select = bar.querySelector<HTMLElement>('[data-tour="pointer"]')!
    expect(select.getAttribute('aria-pressed')).toBe('true')
    expect(select.dataset.variant).toBe('solid')
    expect(bar.querySelector('[data-tour="panels"]')).toBeTruthy()
    await userEvent.keyboard('h')
    await expect.poll(() => select.getAttribute('aria-pressed')).toBe('false')
    await userEvent.hover(page.getByRole('button', { name: 'Zoom' }))
    await expect.element(page.getByRole('tooltip', { name: 'Zoom' })).toBeVisible()
  })

  it('centres one frame that fits both ways in what the panels leave, with nothing to scroll, and scrolls to every edge of one zoomed past it', async () => {
    await page.viewport(1280, 800)
    const { screen } = await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(true)
    const canvas = screen.container.querySelector<HTMLElement>('.editor-canvas')!
    const frame = () => document.querySelector('[data-frame-focused]')!.getBoundingClientRect()
    const json = document.querySelector('[data-dock-side="end"]')!.getBoundingClientRect()
    await expect.poll(() => Math.abs(frame().left + frame().width / 2 - json.left / 2)).toBeLessThan(24)
    const middle = (80 + 800 - 112) / 2
    expect(Math.abs(frame().top + frame().height / 2 - middle)).toBeLessThan(24)
    expect(canvas.scrollHeight).toBeLessThanOrEqual(canvas.clientHeight)
    expect(canvas.scrollWidth).toBeLessThanOrEqual(canvas.clientWidth)
    canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -300, ctrlKey: true, cancelable: true, bubbles: true, clientX: 300, clientY: 300 }))
    await expect.poll(() => document.querySelector('.preview-bar-zoom')?.textContent?.trim()).toBe('300%')
    await expect.poll(() => canvas.scrollWidth > canvas.clientWidth).toBe(true)
    canvas.scrollTo({ left: 0, top: 0 })
    await expect.poll(() => frame().left >= 0 && frame().top >= 0).toBe(true)
    canvas.scrollTo({ left: canvas.scrollWidth, top: canvas.scrollHeight })
    await expect.poll(() => frame().right <= 1280 && frame().bottom <= 800).toBe(true)
  })

  it('moves the frames clear of a card floating beside what’s picked, with no panel docked at the end', async () => {
    await page.viewport(1280, 800)
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => panelShown('json')).toBe(true)
    await togglePanel('JSON')
    await expect.poll(() => panelShown('json')).toBe(false)
    document.querySelector<HTMLElement>('[data-frame-focused] [data-node-id="summary"]')!.click()
    const floating = () => document.querySelector('[data-dock-floating="props"]')?.getBoundingClientRect()
    await expect.poll(() => floating()?.width).toBeGreaterThan(0)
    const paper = () => document.querySelector('[data-frame-focused] .canvas-frame-paper')!.getBoundingClientRect()
    await expect.poll(() => paper().right <= floating()!.left).toBe(true)
  })

  it('says the width’s number is any a frame’s edge is dragged to', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await userEvent.hover(page.elementLocator(document.querySelector('.viewport-bar-width')!))
    await expect.element(page.getByRole('tooltip', { name: 'Drag a frame’s edge for any width' })).toBeVisible()
  })

  it('grows a side out of the button that opens it, and drags a panel as its icon and label', async () => {
    await page.viewport(1280, 800)
    await mountEditor({ kit, widgets: [card], samples }, { transitions: true })
    await expect.poll(() => panelShown('json')).toBe(true)
    await togglePanel('JSON')
    await expect.poll(() => document.querySelector('[data-dock-side="end"]')).toBeNull()
    const animated: Animation[] = []
    const animate = Element.prototype.animate
    Element.prototype.animate = function (this: Element, ...given: Parameters<Element['animate']>) {
      const animation = animate.apply(this, given)
      if (this.matches('[data-dock-side="end"]')) animated.push(animation)
      return animation
    }
    await togglePanel('JSON')
    await expect.poll(() => document.querySelector('[data-dock-side="end"]')).toBeTruthy()
    await expect.poll(() => animated.length).toBeGreaterThan(0)
    Element.prototype.animate = animate
    const head = document.querySelector<HTMLElement>('[data-dock-side="end"] .dock-group-head')!
    const at = head.getBoundingClientRect()
    const pointer = (type: string, target: EventTarget, clientX: number, clientY: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX, clientY, button: 0, bubbles: true, cancelable: true }))
    pointer('pointerdown', head, at.left + 20, at.top + 10)
    pointer('pointermove', window, at.left - 100, at.top + 100)
    await expect.poll(() => document.querySelector('.dock-layout-ghost')?.textContent).toBe('JSON')
    expect(document.querySelector('.dock-layout-ghost .dock-layout-ghost-icon')).toBeTruthy()
    pointer('pointerup', window, at.left - 100, at.top + 100)
  })
})
