import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader/DashboardPageHeader.vue'
import { mountInApp } from '../mount'

describe('DashboardPageHeader', () => {
  it('is a heading of its title and the quieter words after it, a line under it, and its actions at its end', async () => {
    mountInApp(() =>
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

  it('is the heading it’s told to be', async () => {
    mountInApp(() => h(DashboardPageHeader, { title: 'Overview', as: 'h2' }))
    await expect.element(page.getByRole('heading', { level: 2, name: 'Overview' })).toBeVisible()
  })
})
