import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import UserItem from '@/components/dashboard/UserItem/UserItem.vue'
import { mountInApp } from '../mount'

describe('UserItem', () => {
  it('shows a name, the line under it, and the name’s initials', async () => {
    await mountInApp(() => h(UserItem, { name: 'Ada Lovelace', description: 'ada@acme.test' }))
    await expect.element(page.getByText('Ada Lovelace')).toBeVisible()
    await expect.element(page.getByText('ada@acme.test')).toBeVisible()
    await expect.element(page.getByText('AL')).toBeVisible()
  })

  it('opens its menu, given items', async () => {
    const signOut = vi.fn()
    await mountInApp(() => h(UserItem, { name: 'Ada Lovelace', items: [{ label: 'Sign out', onSelect: signOut }] }))
    await page.getByRole('button', { name: 'Ada Lovelace' }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('folded, is its avatar, still named for a screen reader', async () => {
    await mountInApp(() => h(UserItem, { name: 'Ada Lovelace', collapsed: true, items: [{ label: 'Sign out' }] }))
    await expect.element(page.getByRole('button', { name: 'Ada Lovelace' })).toBeVisible()
    expect(document.querySelector('.user-item-text')).toBeNull()
  })
})
