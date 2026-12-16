import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, nextTick, ref } from 'vue'
import BarPopover from '@/components/shell/BarPopover/BarPopover.vue'
import ContextMenu from '@/components/shell/ContextMenu/ContextMenu.vue'
import EditorModal from '@/components/overlays/EditorModal/EditorModal.vue'
import EditorSheet from '@/components/overlays/EditorSheet/EditorSheet.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

afterEach(() => {
  vi.useRealTimers()
  return page.viewport(1280, 900)
})

/** Presses `element` for `ms` on the hold's own clock, so a busy machine can't make a press longer than the test says. */
function hold(element: Element, ms: number, pointerType = 'touch') {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { left, top } = element.getBoundingClientRect()
  const press = { bubbles: true, clientX: left + 5, clientY: top + 5, pointerId: 1, pointerType, isPrimary: true }
  element.dispatchEvent(new PointerEvent('pointerdown', press))
  vi.advanceTimersByTime(ms)
  element.dispatchEvent(new PointerEvent('pointerup', press))
  vi.advanceTimersByTime(1000)
  vi.useRealTimers()
}

async function mountCard() {
  const card = ref()
  const duplicate = vi.fn()
  const items = [[{ label: 'Duplicate', kbds: ['meta', 'd'], onSelect: duplicate }]]
  await mountInApp(() => [h('p', { ref: card, style: 'padding: 2rem' }, 'A card'), h(ContextMenu, { target: card.value, items })])
  return { card, duplicate }
}

describe('ContextMenu, held', () => {
  it('opens as a sheet of the same items on a phone, when a finger holds the target', async () => {
    await page.viewport(390, 844)
    const { card, duplicate } = await mountCard()
    await expect.element(page.getByText('A card')).toBeVisible()
    hold(card.value, 600)
    await expect.element(page.getByRole('dialog', { name: 'Actions' })).toBeVisible()
    // No keys to press on a phone.
    expect(document.querySelector('.context-menu-item-kbds')).toBeNull()
    await cameToRest('.editor-sheet')
    await page.getByRole('menuitem', { name: 'Duplicate' }).click()
    expect(duplicate).toHaveBeenCalled()
  })

  it('stays shut for a mouse held down, which is a drag, and for a touch let go too soon', async () => {
    const { card } = await mountCard()
    await expect.element(page.getByText('A card')).toBeVisible()
    hold(card.value, 600, 'mouse')
    hold(card.value, 200)
    await nextTick()
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })
})

describe('On a phone', () => {
  it('opens BarPopover’s content in a sheet named for the button', async () => {
    await page.viewport(390, 844)
    await mountInApp(() => h(BarPopover, { icon: 'i-lucide-sliders-horizontal', label: 'Props' }, () => h('p', 'What it’s given')))
    await page.getByRole('button', { name: 'Props' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Props' })).toBeVisible()
    await expect.element(page.getByText('What it’s given')).toBeVisible()
  })

  it('slides a sheet that expands in from below, and keeps the end of what’s in it on the screen', async () => {
    await page.viewport(390, 844)
    const tall = Array.from({ length: 40 }, (_, row) => h('p', `Row ${row + 1}`))
    await mountInApp(() => h(EditorSheet, { open: true, title: 'Layers', expands: true }, { body: () => tall }))
    await expect.element(page.getByText('Row 1', { exact: true })).toBeInTheDocument()
    const sheet = () => document.querySelector('.editor-sheet')!
    const firstTop = sheet().getBoundingClientRect().top
    await expect.poll(() => sheet().getBoundingClientRect().top).toBeLessThan(firstTop - 100)

    // Once it's settled, the body ends on the screen, so its last row can be scrolled to.
    const body = document.querySelector('.editor-sheet-body')!
    await expect.poll(() => body.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight)
    body.scrollTop = body.scrollHeight
    await expect.element(page.getByText('Row 40')).toBeInViewport()
  })

  it('draws EditorModal as a sheet, its confirm button with the icon and colour asked for', async () => {
    await page.viewport(390, 844)
    const modal = { open: true, title: 'Import', confirm: 'Import', confirmIcon: 'i-lucide-upload', confirmColor: 'primary' as const }
    await mountInApp(() => h(EditorModal, modal, () => h('p', 'A file to import')))
    await expect.element(page.getByRole('dialog', { name: 'Import' })).toBeVisible()
    expect(document.querySelector('.editor-sheet')).not.toBeNull()
    const confirm = page.getByRole('button', { name: 'Import' }).element()
    expect(confirm.querySelector('[class*="i-lucide-upload"], svg')).not.toBeNull()
    expect(confirm.dataset.color).toBe('primary')
  })
})
