import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import ContextMenu from '@/components/shell/ContextMenu/ContextMenu.vue'
import { mountInApp } from '../mount'

async function mountCards() {
  const board = ref()
  const picked = ref<string>()
  const duplicate = vi.fn()
  const items = () => [
    [
      { label: `Duplicate ${picked.value}`, onSelect: () => duplicate(picked.value) },
      { label: 'Rename', onSelect: () => {} },
    ],
    [{ label: 'Delete', color: 'error', disabled: true }],
  ]
  const choose = (event: Event) => !!(picked.value = (event.target as Element).closest<HTMLElement>('[data-card]')?.dataset.card)
  await mountInApp(() => [
    // Side by side and far apart, so the open menu never covers the other card.
    h('div', { ref: board, style: 'display: flex; gap: 24rem; padding: 2rem' }, [
      h('p', { 'data-card': 'Headline' }, 'Headline'),
      h('p', { 'data-card': 'Image' }, 'Image'),
    ]),
    h(ContextMenu, { target: board.value, items: items(), when: choose }),
  ])
  return { duplicate }
}

describe('ContextMenu, right-clicked', () => {
  it('opens on what was clicked, with its first item focused, and runs the one picked', async () => {
    const { duplicate } = await mountCards()
    await page.getByText('Headline').click({ button: 'right' })
    const first = page.getByRole('menuitem', { name: 'Duplicate Headline' })
    await expect.element(first).toHaveFocus()
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toBeDisabled()
    await first.click()
    expect(duplicate).toHaveBeenCalledWith('Headline')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })

  it('moves to another card when that one is right-clicked while it’s open', async () => {
    await mountCards()
    await page.getByText('Headline').click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate Headline' })).toBeVisible()
    await page.getByText('Image').click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate Image' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate Headline' })).not.toBeInTheDocument()
  })

  it('moves through the items it can pick with ↑ and ↓, round from the last to the first', async () => {
    await mountCards()
    await page.getByText('Image').click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate Image' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
    // Delete can't be picked, so the next is the first again.
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate Image' })).toHaveFocus()
  })

  it('closes on Escape', async () => {
    await mountCards()
    await page.getByText('Image').click({ button: 'right' })
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })
})
