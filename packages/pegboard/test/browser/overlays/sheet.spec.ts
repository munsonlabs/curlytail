import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, nextTick, ref } from 'vue'
import EditorModal from '@/components/overlays/EditorModal/EditorModal.vue'
import EditorSheet from '@/components/overlays/EditorSheet/EditorSheet.vue'
import TwoSides from '../fixtures/TwoSides.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

const PHONE = [390, 844] as const
afterEach(() => page.viewport(1280, 900))

describe('EditorSheet', () => {
  it('comes up with its title, body and footer, and closes on Escape', async () => {
    const open = ref(true)
    await mountInApp(() =>
      h(
        EditorSheet,
        { open: open.value, 'onUpdate:open': (next) => (open.value = next), title: 'Share the page' },
        { body: () => h('p', 'The link'), footer: () => h('button', 'Done') },
      ),
    )
    await expect.element(page.getByRole('dialog', { name: 'Share the page' })).toBeVisible()
    await expect.element(page.getByText('The link')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => open.value).toBe(false)
    // Gone, not only closing: on a busy machine, one still sliding out would lie over the next test's page.
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays up beside the page, when it isn’t modal, while the page is used', async () => {
    const pressed = vi.fn()
    const closed = vi.fn()
    await mountInApp(() => [
      h('button', { onClick: pressed, style: 'position: fixed; top: 1rem; left: 1rem' }, 'On the page'),
      h(EditorSheet, { open: true, title: 'Layers', modal: false, 'onUpdate:open': closed }, { body: () => h('p', 'The layers') }),
    ])
    await expect.element(page.getByText('The layers')).toBeVisible()
    await page.getByRole('button', { name: 'On the page' }).click()
    expect(pressed).toHaveBeenCalled()
    await nextTick()
    expect(closed).not.toHaveBeenCalled()
    await expect.element(page.getByText('The layers')).toBeVisible()
  })
})

describe('On a phone', () => {
  it('draws EditorModal as a sheet, with the same form and buttons', async () => {
    await page.viewport(...PHONE)
    const confirm = vi.fn()
    await mountInApp(() =>
      h(EditorModal, { open: true, title: 'Rename', confirm: 'Save', onConfirm: confirm }, () => h('input', { 'aria-label': 'Title' })),
    )
    await expect.element(page.getByRole('dialog', { name: 'Rename' })).toBeVisible()
    expect(document.querySelector('.editor-sheet')).not.toBeNull()
    // Come to rest first: on a busy machine, a click can land while it's still sliding in.
    await cameToRest('.editor-sheet')
    await page.getByRole('button', { name: 'Save' }).click()
    expect(confirm).toHaveBeenCalled()
  })

  it('shows the docks’ panels one at a time in a sheet, leaving the layout for a wider screen as it was', async () => {
    await page.viewport(...PHONE)
    const view = ref()
    await mountInApp(() => h(TwoSides, { ref: view }))
    await expect.poll(() => view.value?.docks.sheet.value).toBe(true)
    expect(document.querySelector('[data-dock-side]')).toBeNull()

    view.value.docks.togglePanel('theme')
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    await page.getByRole('button', { name: 'Show Layers' }).click()
    await expect.element(page.getByText('What’s in Layers.')).toBeVisible()
    expect(view.value.docks.shown('layers')).toBe(true)

    // Both were open beside the canvas before, and still are for when the screen is wide again.
    expect([view.value.docks.panels.layers, view.value.docks.panels.theme]).toEqual([true, true])
  })

  it('opens the docks’ sheet part way up, and its handle drags it up to nearly the whole screen', async () => {
    await page.viewport(...PHONE)
    const view = ref()
    await mountInApp(() => h(TwoSides, { ref: view }))
    await expect.poll(() => view.value?.docks.sheet.value).toBe(true)
    view.value.docks.togglePanel('theme')
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    const top = () => Math.round(document.querySelector('.editor-sheet')!.getBoundingClientRect().top)
    // Part way: 60% of 844px showing.
    await expect.poll(top).toBeGreaterThan(300)

    // The drawer takes no drag in the half second after it opens.
    await new Promise((resolve) => setTimeout(resolve, 600))
    const handle = page.elementLocator(document.querySelector('[data-slot="handle"]')!)
    await userEvent.dragAndDrop(handle, page.elementLocator(document.body), { targetPosition: { x: 195, y: 60 }, steps: 20 })
    // Nearly all: 95% showing.
    await expect.poll(top).toBeLessThan(80)
  })

  it('moves to the next panel, or the one before, when a finger swipes sideways across the docks’ sheet', async () => {
    await page.viewport(...PHONE)
    const view = ref()
    await mountInApp(() => h(TwoSides, { ref: view }))
    await expect.poll(() => view.value?.docks.sheet.value).toBe(true)
    view.value.docks.togglePanel('layers')
    await expect.element(page.getByText('What’s in Layers.')).toBeVisible()

    const swipe = (from: number, to: number) => {
      const head = document.querySelector('.editor-sheet [data-slot="header"]')!
      const { top } = head.getBoundingClientRect()
      const finger = (type: string, x: number) =>
        new PointerEvent(type, { bubbles: true, clientX: x, clientY: top + 10, pointerId: 1, pointerType: 'touch', isPrimary: true })
      head.dispatchEvent(finger('pointerdown', from))
      for (let step = 1; step <= 5; step++) window.dispatchEvent(finger('pointermove', from + ((to - from) * step) / 5))
      window.dispatchEvent(finger('pointerup', to))
    }
    swipe(300, 120)
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    expect(view.value.docks.shown('theme')).toBe(true)
    swipe(300, 120)
    expect(view.value.docks.shown('theme')).toBe(true)
    swipe(100, 300)
    await expect.element(page.getByText('What’s in Layers.')).toBeVisible()
  })

  it('keeps its title whole on a phone, scrolling head actions that don’t fit beside it', async () => {
    await page.viewport(...PHONE)
    const actions = () =>
      Array.from({ length: 12 }, (_, at) => h('button', { 'aria-label': `Panel ${at}`, style: 'width: 2rem; flex: none' }, String(at)))
    await mountInApp(() => h(EditorSheet, { open: true, title: 'Insert', modal: false }, { actions, body: () => h('p', 'Blocks') }))
    await expect.element(page.getByText('Blocks')).toBeVisible()
    const title = page.getByRole('heading', { name: 'Insert' }).element().getBoundingClientRect()
    const first = page.getByRole('button', { name: 'Panel 0' }).element().getBoundingClientRect()
    expect(title.width).toBeGreaterThan(20)
    expect(first.left).toBeGreaterThanOrEqual(title.right)
  })
})
