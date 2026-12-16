import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseMenubar from '@/components/base/BaseMenubar/BaseMenubar.vue'
import { mountInApp } from '../mount'

async function mountMenubar() {
  const opened = vi.fn()
  const ticked = vi.fn()
  const menus = [
    {
      label: 'File',
      items: [[{ label: 'Open', kbds: ['meta', 'o'], onSelect: opened }], [{ label: 'Recent', children: [{ label: 'Home', onSelect: opened }] }]],
    },
    { label: 'Edit', items: [{ label: 'Undo' }, { label: 'Redo', disabled: true }] },
    { label: 'View', items: [{ label: 'Rulers', type: 'checkbox' as const, checked: false, onUpdateChecked: ticked }] },
  ]
  await mountInApp(() => h(BaseMenubar, { menus }))
  return { opened, ticked }
}

describe('BaseMenubar', () => {
  it('opens a menu from its name, in groups, and runs the item picked', async () => {
    const { opened } = await mountMenubar()
    await page.getByRole('menuitem', { name: 'File' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    expect(document.querySelectorAll('[role="menu"] [role="group"]')).toHaveLength(2)
    await page.getByRole('menuitem', { name: /Open/ }).click()
    expect(opened).toHaveBeenCalledOnce()
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })

  it('goes along the bar with the arrows, opening each menu in turn', async () => {
    await mountMenubar()
    await page.getByRole('menuitem', { name: 'File' }).click()
    await expect.element(page.getByRole('menuitem', { name: /Open/ })).toBeVisible()
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(page.getByRole('menuitem', { name: 'Undo' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Redo' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(page.getByRole('menuitem', { name: /Open/ })).toBeVisible()
  })

  it('opens a submenu with →, and ticks a checkbox', async () => {
    const { opened, ticked } = await mountMenubar()
    await page.getByRole('menuitem', { name: 'File' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
    await expect.element(page.getByRole('menuitem', { name: 'Home' })).toBeVisible()
    await userEvent.keyboard('{Enter}')
    expect(opened).toHaveBeenCalledOnce()
    await page.getByRole('menuitem', { name: 'View' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Rulers' }).click()
    expect(ticked).toHaveBeenCalledWith(true)
  })
})
