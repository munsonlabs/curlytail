import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { cellOf, cellsOf, home, mountLayoutEditor } from './mountLayoutEditor'

const columnsOf = (slot: string) => Number(/span (\d+)/.exec(cellOf(slot).style.gridColumn)?.[1])
const order = (layout: { sections: { slots: { id: string }[] }[] }) => layout.sections[0]!.slots.map((slot) => slot.id)

describe('the layout editor, in a browser', () => {
  it('says the width in px beside its buttons, what each scheme previews, and sizes the name to it', async () => {
    await mountLayoutEditor()
    await expect.poll(() => document.querySelector('.view-bar-width')?.textContent).toMatch(/^\d+$/)
    await userEvent.hover(page.getByRole('button', { name: 'Light or dark: Page' }))
    await expect.element(page.getByRole('tooltip', { name: 'Preview follows the page' })).toBeVisible()
    const name = page.getByRole('textbox', { name: "The layout's name" }).element().getBoundingClientRect().width
    expect(name).toBeLessThan(12 * 16)
  })

  it('opens a slot’s popover on a click, and redraws it as its size at this width changes', async () => {
    const state = await mountLayoutEditor()
    await expect.poll(() => cellOf('lead')).toBeTruthy()
    await page.elementLocator(cellOf('lead')).click()
    const columns = page.getByRole('spinbutton', { name: 'Columns' })
    await expect.element(columns).toBeVisible()
    await columns.fill('6')
    await userEvent.keyboard('{Enter}')
    expect(state.layout.sections[0]!.slots[0]!.span).toEqual({ md: 12, lg: 6 })
    await expect.poll(() => columnsOf('lead')).toBe(6)
  })

  it('resizes a slot by its edge, in columns, and reorders one dragged onto another', async () => {
    const state = await mountLayoutEditor()
    await expect.poll(() => cellOf('lead')).toBeTruthy()
    await page.elementLocator(cellOf('lead')).click()
    const edge = page.getByRole('separator', { name: 'Its columns' })
    await expect.element(edge).toBeVisible()
    const box = edge.element().getBoundingClientRect()
    const column = cellOf('lead').getBoundingClientRect().width / 8
    edge.element().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: box.x + 2, clientY: box.y + 8, pointerId: 1, button: 0 }))
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: box.x + 2 - column * 2, clientY: box.y + 8, pointerId: 1 }))
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: box.x + 2 - column * 2, clientY: box.y + 8, pointerId: 1 }))
    await expect.poll(() => state.layout.sections[0]!.slots[0]!.span?.lg).toBe(6)

    await userEvent.keyboard('{Escape}')
    await userEvent.dragAndDrop(page.elementLocator(cellOf('side')), page.elementLocator(cellOf('lead')), {
      targetPosition: { x: 4, y: 20 },
      steps: 10,
    })
    await expect.poll(() => order(state.layout)).toEqual(['side', 'lead'])
  })

  it('draws a full-width item on a row of its own, and the slot’s box round its own cell only', async () => {
    await mountLayoutEditor({ ...home(), widths: { advert: 'full' } })
    await expect.poll(() => cellsOf('card').length).toBeGreaterThan(1)
    const full = cellsOf('card').find((cell) => cell.hasAttribute('data-full'))!
    expect(full.getBoundingClientRect().width).toBeGreaterThan(cellOf('card').getBoundingClientRect().width * 2)
    await page.elementLocator(cellOf('card')).click()
    const edge = page.getByRole('separator', { name: 'Its columns' })
    await expect.element(edge).toBeVisible()
    const own = cellOf('card').getBoundingClientRect()
    const handle = edge.element().getBoundingClientRect()
    expect(Math.abs(handle.left - own.right)).toBeLessThan(16)
  })

  it('undoes and redoes with ⌘Z and ⇧⌘Z, deletes the selected slot and lets it go with Escape', async () => {
    const state = await mountLayoutEditor()
    await expect.poll(() => cellOf('side')).toBeTruthy()
    await page.elementLocator(cellOf('side')).click()
    await expect.element(page.getByRole('button', { name: 'Delete the slot' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('button', { name: 'Delete the slot' })).not.toBeInTheDocument()
    await page.elementLocator(cellOf('side')).click()
    await expect.element(page.getByRole('button', { name: 'Delete the slot' })).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Delete}')
    await expect.poll(() => order(state.layout)).toEqual(['lead'])
    await userEvent.keyboard('{Meta>}z{/Meta}')
    await expect.poll(() => order(state.layout)).toEqual(['lead', 'side'])
    await userEvent.keyboard('{Shift>}{Meta>}z{/Meta}{/Shift}')
    await expect.poll(() => order(state.layout)).toEqual(['lead'])
  })
})
