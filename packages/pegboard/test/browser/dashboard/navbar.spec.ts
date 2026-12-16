import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import DashboardGroup from '@/components/dashboard/DashboardGroup/DashboardGroup.vue'
import DashboardNavbar from '@/components/dashboard/DashboardNavbar/DashboardNavbar.vue'
import DashboardPanel from '@/components/dashboard/DashboardPanel/DashboardPanel.vue'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar/DashboardSidebar.vue'
import UserItem from '@/components/dashboard/UserItem/UserItem.vue'
import type { DashboardVariant } from '@/types/dashboard'
import { mountInApp } from '../mount'

const NAV = [{ label: 'Home', icon: 'i-lucide-house', active: true }]

interface TopBarOptions {
  width?: string
  title?: string
  variant?: DashboardVariant
  signOut?: () => void
}

function mountTopBar({ width = '100%', title = 'Overview', variant = 'floating', signOut = () => {} }: TopBarOptions = {}) {
  return mountInApp(() =>
    h('div', { style: `width: ${width}; height: 480px` }, [
      h(DashboardGroup, { persistent: false, variant }, () => [
        h(
          DashboardNavbar,
          { title },
          {
            right: () => h('button', { type: 'button' }, 'Search'),
            trailing: () => h(UserItem, { name: 'Ada Lovelace', items: [{ label: 'Sign out', onSelect: signOut }] }),
          },
        ),
        h(DashboardSidebar, { items: NAV, collapsible: true }),
        h(DashboardPanel, null, () => h('p', 'The page')),
      ]),
    ]),
  )
}

const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()

describe('DashboardNavbar along the top', () => {
  it('in the group, floating, is two pills above the sidebar and the page, from one side to the other', async () => {
    await mountTopBar()
    await expect.poll(() => document.querySelector('.dashboard-navbar')?.getAttribute('data-placement')).toBe('top')
    expect(document.querySelectorAll('.dashboard-navbar .editor-pill')).toHaveLength(2)
    await expect.poll(() => box('.dashboard-navbar').bottom <= box('.dashboard-sidebar').top).toBe(true)
    expect(box('.dashboard-navbar').bottom).toBeLessThanOrEqual(box('.dashboard-panel').top)
    expect(Math.round(box('.dashboard-navbar-start').left)).toBe(Math.round(box('.dashboard-sidebar').left))
    expect(Math.round(box('.dashboard-navbar-end').right)).toBe(Math.round(box('.dashboard-panel').right))
    await expect.element(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  })

  it('in a panel’s header, is that panel’s head, with no pills', async () => {
    await mountInApp(() =>
      h('div', { style: 'height: 320px' }, [
        h(DashboardGroup, { persistent: false }, () => [h(DashboardPanel, null, { header: () => h(DashboardNavbar, { title: 'Inbox' }) })]),
      ]),
    )
    await expect.poll(() => document.querySelector('.dashboard-navbar')?.getAttribute('data-placement')).toBe('panel')
    expect(document.querySelector('.dashboard-group')!.hasAttribute('data-top-bar')).toBe(false)
    expect(document.querySelector('.dashboard-panel .dashboard-navbar .editor-pill')).toBeNull()
  })

  it('inset or flush, is a plain bar along the top, not pills', async () => {
    await mountTopBar({ variant: 'flush' })
    await expect.poll(() => document.querySelector('.dashboard-group')?.hasAttribute('data-top-bar')).toBe(true)
    expect(document.querySelector('.dashboard-navbar .editor-pill')).toBeNull()
    expect(box('.dashboard-navbar').bottom).toBeLessThanOrEqual(box('.dashboard-sidebar').top)
  })

  it('folds the sidebar from its button', async () => {
    await mountTopBar()
    await page.getByRole('button', { name: 'Collapse the sidebar' }).click()
    await expect.poll(() => document.querySelector('.dashboard-sidebar')?.hasAttribute('data-rail')).toBe(true)
  })

  it('draws who’s signed in as their avatar alone, their menu opening under it', async () => {
    const signOut = vi.fn()
    await mountTopBar({ signOut })
    const avatar = page.getByRole('button', { name: 'Ada Lovelace' })
    await expect.element(avatar).toBeVisible()
    expect(document.querySelector('.dashboard-navbar .user-item-text')).toBeNull()
    await avatar.click()
    const signOutItem = page.getByRole('menuitem', { name: 'Sign out' })
    await expect.element(signOutItem).toBeVisible()
    expect(signOutItem.element().getBoundingClientRect().top).toBeGreaterThan(box('.dashboard-navbar .user-item').bottom)
    await signOutItem.click()
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('on a phone, keeps its end whole and shortens its title to fit beside it', async () => {
    await mountTopBar({ width: '360px', title: 'A very long name for the page that cannot fit along the top of a phone' })
    await expect.poll(() => document.querySelector('.dashboard-group')?.hasAttribute('data-narrow')).toBe(true)
    const group = box('.dashboard-group')
    const end = box('.dashboard-navbar-end')
    expect(end.right).toBeLessThanOrEqual(group.right)
    expect(box('.dashboard-navbar-start').right).toBeLessThanOrEqual(end.left)
    const title = document.querySelector('.dashboard-navbar-title')!
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
  })
})
