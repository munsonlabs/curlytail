import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import DashboardGroup from '@/components/dashboard/DashboardGroup/DashboardGroup.vue'
import DashboardNavbar from '@/components/dashboard/DashboardNavbar/DashboardNavbar.vue'
import DashboardPanel from '@/components/dashboard/DashboardPanel/DashboardPanel.vue'
import DashboardToolbar from '@/components/dashboard/DashboardToolbar/DashboardToolbar.vue'
import { mountInApp } from '../mount'

const KEY = 'pegboard-test:panels'

function mountPanels() {
  return mountInApp(() =>
    h('div', { style: 'width: 100%; height: 400px' }, [
      h(DashboardGroup, { storageKey: KEY }, () => [
        h(DashboardPanel, { id: 'list', label: 'Inbox', resizable: true, minSize: 200, maxSize: 400, defaultSize: 260 }, () => h('p', 'Messages')),
        h(DashboardPanel, null, {
          header: () => [
            h(DashboardNavbar, { title: 'A message' }, { right: () => h('button', 'Reply') }),
            h(DashboardToolbar, null, { default: () => h('span', 'Filters'), right: () => h('button', 'Sort') }),
          ],
          default: () => h('p', 'Its body'),
          footer: () => h('p', 'Its foot'),
        }),
      ]),
    ]),
  )
}

const handle = () => page.getByRole('separator', { name: 'Resize Inbox' })

afterEach(() => {
  localStorage.removeItem(`${KEY}:list:width`)
  return page.viewport(1280, 900)
})

describe('DashboardPanel', () => {
  it('draws its head, its body and its foot, the navbar’s title a heading', async () => {
    await mountPanels()
    await expect.element(page.getByRole('heading', { level: 1, name: 'A message' })).toBeVisible()
    for (const text of ['Filters', 'Its body', 'Its foot']) await expect.element(page.getByText(text)).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Sort' })).toBeVisible()
  })

  it('is resized from its edge, within its sizes, and starts as it was left', async () => {
    const first = await mountPanels()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '260')
    handle().element().focus()
    await userEvent.keyboard('{End}')
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '400')
    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '384')
    await first.unmount()
    await mountPanels()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '384')
    await handle().dblClick()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '260')
  })

  it('shares the room on a phone, with no handle', async () => {
    await page.viewport(390, 844)
    await mountPanels()
    await expect.element(page.getByText('Messages')).toBeVisible()
    await expect.element(handle()).not.toBeInTheDocument()
  })
})
