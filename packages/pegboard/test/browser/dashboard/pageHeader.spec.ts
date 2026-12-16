import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader/DashboardPageHeader.vue'
import { mountInApp } from '../mount'

describe('DashboardPageHeader', () => {
  it('is a heading of its title and the quieter words after it, a line under it, and its actions at its end', async () => {
    await mountInApp(() =>
      h(DashboardPageHeader, { title: 'Newsroom', titleMuted: 'this week', description: 'How it’s read.' }, { actions: () => h('button', 'Export') }),
    )
    await expect.element(page.getByRole('heading', { level: 1, name: 'Newsroom this week' })).toBeVisible()
    await expect.element(page.getByText('How it’s read.')).toBeVisible()
    const muted = document.querySelector('.dashboard-page-header-muted')!
    const title = document.querySelector('.dashboard-page-header-title')!
    expect(getComputedStyle(muted).color).not.toBe(getComputedStyle(title).color)
    const actions = page.getByRole('button', { name: 'Export' }).element().getBoundingClientRect()
    expect(actions.left).toBeGreaterThan(title.getBoundingClientRect().right)
  })

  it('centres its title and line, its actions under them, when told to', async () => {
    await mountInApp(() =>
      h(DashboardPageHeader, { title: 'Layouts', description: 'How a page is laid out.', centred: true }, { actions: () => h('button', 'New') }),
    )
    const header = document.querySelector('.dashboard-page-header')!.getBoundingClientRect()
    const title = document.querySelector('.dashboard-page-header-title')!.getBoundingClientRect()
    expect(Math.abs(title.left + title.width / 2 - (header.left + header.width / 2))).toBeLessThan(1)
    const actions = page.getByRole('button', { name: 'New' }).element().getBoundingClientRect()
    expect(actions.top).toBeGreaterThan(title.bottom)
  })

  it('is the heading it’s told to be', async () => {
    await mountInApp(() => h(DashboardPageHeader, { title: 'Overview', as: 'h2' }))
    await expect.element(page.getByRole('heading', { level: 2, name: 'Overview' })).toBeVisible()
  })
})
