import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import DashboardSwitcher from '@/components/dashboard/DashboardSwitcher/DashboardSwitcher.vue'
import UserItem from '@/components/dashboard/UserItem/UserItem.vue'
import type { BaseMenuItem } from '@/types/base'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

beforeEach(() => page.viewport(390, 844))
afterEach(() => page.viewport(1280, 900))

async function mountMenu(items: BaseMenuItem[] | BaseMenuItem[][], props: Record<string, unknown> = {}) {
  await mountInApp(() => h(BaseDropdownMenu, { items, ...props }, () => h(BaseButton, { icon: 'i-lucide-ellipsis', 'aria-label': 'Story' })))
  return page.getByRole('button', { name: 'Story' })
}

describe('BaseDropdownMenu, on a phone', () => {
  it('opens as a sheet named for its trigger, runs the item picked, and gives the focus back', async () => {
    const duplicate = vi.fn()
    const trigger = await mountMenu([
      [{ label: 'Duplicate', icon: 'i-lucide-copy', description: 'A copy below it', onSelect: duplicate }],
      [{ label: 'Delete', color: 'error', disabled: true }],
    ])
    await trigger.click()
    const sheet = page.getByRole('dialog', { name: 'Story' })
    await expect.element(sheet).toBeVisible()
    expect(document.querySelector('.editor-sheet')).not.toBeNull()
    await expect.element(page.getByText('A copy below it')).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('aria-disabled', 'true')
    await cameToRest('.editor-sheet')
    await page.getByRole('menuitem', { name: /Duplicate/ }).click()
    expect(duplicate).toHaveBeenCalledOnce()
    await expect.element(sheet).not.toBeInTheDocument()
    await expect.element(trigger).toHaveFocus()
  })

  it('takes ui.sheet, never the dropdown’s ui.content, so a dropdown’s size stays off the sheet', async () => {
    const trigger = await mountMenu([{ label: 'Rename' }], { ui: { content: 'dropdown-only', sheet: 'sheet-only' } })
    await trigger.click()
    await expect.element(page.getByRole('menu', { name: 'Story' })).toBeVisible()
    expect(document.querySelector('.base-menu-sheet.sheet-only')).not.toBeNull()
    expect(document.querySelector('.dropdown-only')).toBeNull()
  })

  it('focuses its first item, and ↑, ↓ and End move through the ones that can be picked', async () => {
    await mountMenu([{ label: 'Rename' }, { label: 'Move', disabled: true }, { label: 'Share' }])
    const trigger = page.getByRole('button', { name: 'Story' })
    trigger.element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', { name: 'Share' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect.element(page.getByRole('menuitem', { name: 'Share' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(trigger).toHaveFocus()
  })

  it('ticks the checked radio, picks another, and lists a submenu’s items under its name', async () => {
    const size = ref('Small')
    const radio = (label: string): BaseMenuItem => ({ label, type: 'radio', checked: size.value === label, onSelect: () => (size.value = label) })
    await mountInApp(() =>
      h(
        BaseDropdownMenu,
        { items: [[radio('Small'), radio('Large')], [{ label: 'Theme', children: [{ label: 'Dark', type: 'checkbox', checked: true }] }]] },
        () => h(BaseButton, { label: 'Size' }),
      ),
    )
    await page.getByRole('button', { name: 'Size' }).click()
    await expect.element(page.getByRole('menuitemradio', { name: 'Small' })).toHaveAttribute('aria-checked', 'true')
    await expect.element(page.getByRole('menuitemradio', { name: 'Large' })).toHaveAttribute('aria-checked', 'false')
    await expect.element(page.getByText('Theme')).toBeVisible()
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true')
    await cameToRest('.editor-sheet')
    await page.getByRole('menuitemradio', { name: 'Large' }).click()
    expect(size.value).toBe('Large')
  })

  it('stays open when an item’s onSelect cancels its event', async () => {
    await mountMenu([{ label: 'Pin', onSelect: (event: Event) => event.preventDefault() }])
    await page.getByRole('button', { name: 'Story' }).click()
    await cameToRest('.editor-sheet')
    await page.getByRole('menuitem', { name: 'Pin' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Story' })).toBeVisible()
  })

  it('stays a dropdown with `sheet: never`, for a small picker in a form', async () => {
    await mountMenu([{ label: 'Rename' }], { sheet: 'never' })
    await page.getByRole('button', { name: 'Story' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible()
    expect(document.querySelector('.editor-sheet')).toBeNull()
    expect(page.getByRole('dialog').elements()).toHaveLength(0)
  })
})

describe('Menus built on it, on a phone', () => {
  it('opens DashboardSwitcher’s list as a sheet of radios with their logos and lines, and its actions', async () => {
    const current = ref('acme')
    const create = vi.fn()
    const items = [
      { value: 'acme', label: 'Acme', description: 'Pro plan' },
      { value: 'globex', label: 'Globex', description: 'Free plan' },
    ]
    await mountInApp(() =>
      h(DashboardSwitcher, {
        items,
        actions: [{ label: 'New team', icon: 'i-lucide-plus', onSelect: create }],
        modelValue: current.value,
        'onUpdate:modelValue': (value?: string) => (current.value = value!),
      }),
    )
    const trigger = page.getByRole('button', { name: 'Acme' })
    await trigger.click()
    await expect.element(page.getByRole('dialog', { name: 'Switch to' })).toBeVisible()
    await expect.element(page.getByRole('menuitemradio', { name: /Acme/ })).toHaveAttribute('aria-checked', 'true')
    await expect.element(page.getByText('Free plan')).toBeVisible()
    expect(document.querySelectorAll('.editor-sheet .base-avatar')).toHaveLength(2)
    await expect.element(page.getByRole('menuitem', { name: 'New team' })).toBeVisible()
    await cameToRest('.editor-sheet')
    await page.getByRole('menuitemradio', { name: /Globex/ }).click()
    await expect.poll(() => current.value).toBe('globex')
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Globex' })).toHaveFocus()
  })

  it('opens UserItem’s menu as a sheet named for the person', async () => {
    await mountInApp(() => h(UserItem, { name: 'Ada Lovelace', items: [[{ label: 'Sign out', icon: 'i-lucide-log-out' }]] }))
    await page.getByRole('button', { name: /Ada Lovelace/ }).click()
    await expect.element(page.getByRole('dialog', { name: 'Ada Lovelace' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Sign out' })).toBeVisible()
  })
})

describe('BaseDropdownMenu, on a wider screen', () => {
  it('draws a group’s radios as one choice, the checked one ticked, and an avatar in front of an item', async () => {
    await page.viewport(1280, 900)
    const picked = vi.fn()
    const radio = (label: string, checked = false): BaseMenuItem => ({
      label,
      type: 'radio',
      checked,
      avatar: { text: label[0] },
      onSelect: () => picked(label),
    })
    await mountInApp(() => h(BaseDropdownMenu, { items: [radio('Acme', true), radio('Globex')] }, () => h(BaseButton, { label: 'Team' })))
    await page.getByRole('button', { name: 'Team' }).click()
    await expect.element(page.getByRole('menuitemradio', { name: /Acme/ })).toHaveAttribute('aria-checked', 'true')
    expect(document.querySelectorAll('.base-menu .base-avatar')).toHaveLength(2)
    expect(document.querySelector('.editor-sheet')).toBeNull()
    await page.getByRole('menuitemradio', { name: /Globex/ }).click()
    expect(picked).toHaveBeenCalledWith('Globex')
  })
})
