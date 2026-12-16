import { describe, expect, it } from 'vite-plus/test'
import { h, type Component } from 'vue'
import Card from '@/components/data/Card/Card.vue'
import DataTable from '@/components/data/DataTable/DataTable.vue'
import StatTile from '@/components/data/StatTile/StatTile.vue'
import DashboardGroup from '@/components/dashboard/DashboardGroup/DashboardGroup.vue'
import DashboardNavbar from '@/components/dashboard/DashboardNavbar/DashboardNavbar.vue'
import DashboardPanel from '@/components/dashboard/DashboardPanel/DashboardPanel.vue'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar/DashboardSidebar.vue'
import DashboardToolbar from '@/components/dashboard/DashboardToolbar/DashboardToolbar.vue'
import { mountInApp } from '../mount'

const ROWS = [{ id: 1, title: 'Harbour reopens' }]
const COLUMNS = [{ key: 'title', label: 'Title' }]

function mountDashboard(groupProps: Record<string, unknown> = {}, sidebarProps: Record<string, unknown> = {}) {
  return mountInApp(() =>
    h('div', { style: 'width: 100%; height: 480px' }, [
      h(DashboardGroup, { persistent: false, ...groupProps }, () => [
        h(DashboardSidebar, { items: [{ label: 'Home', icon: 'i-lucide-house', active: true }], ...sidebarProps }),
        h(DashboardPanel, null, {
          header: () => [
            h(DashboardNavbar, { title: 'Overview' }),
            h(DashboardToolbar, null, { default: () => h('button', 'This week'), right: () => h('button', 'Export') }),
          ],
          default: () => [
            h(StatTile, { label: 'Readers', value: '114,490' }),
            h(Card, { title: 'Stories' }, () => h(DataTable as Component, { items: ROWS, columns: COLUMNS, caption: 'Stories' })),
            h(Card, { title: 'Most read', variant: 'outline' }, () =>
              h(DataTable as Component, { items: ROWS, columns: COLUMNS, caption: 'Most read', variant: 'outline' }),
            ),
          ],
        }),
      ]),
    ]),
  )
}

const variantOf = (selector: string) => document.querySelector(selector)!.getAttribute('data-variant')
const cards = () => [...document.querySelectorAll('.card')].map((card) => card.getAttribute('data-variant'))
const tables = () => [...document.querySelectorAll('.data-table')].map((table) => table.getAttribute('data-variant'))

describe('A dashboard’s variant', () => {
  it('is floating unless it says otherwise, every part of it floating, the cards and tiles in a panel subtle', async () => {
    await mountDashboard()
    await expect.poll(() => variantOf('.dashboard-group')).toBe('floating')
    for (const part of ['.dashboard-sidebar', '.dashboard-panel', '.dashboard-navbar', '.dashboard-toolbar']) {
      expect(variantOf(part), part).toBe('floating')
    }
    expect(variantOf('.stat-tile')).toBe('subtle')
    expect(cards()).toEqual(['subtle', 'outline'])
  })

  it('draws a toolbar in a page’s panel as a plain row, and puts its ends in pills on the stage', async () => {
    await mountDashboard()
    await expect.poll(() => variantOf('.dashboard-toolbar')).toBe('floating')
    expect(document.querySelector('.dashboard-toolbar')!.getAttribute('data-placement')).toBe('panel')
    expect(document.querySelector('.dashboard-toolbar .editor-pill')).toBeNull()
    await mountInApp(() =>
      h(DashboardGroup, { persistent: false }, () =>
        h(DashboardToolbar, { class: 'on-stage' }, { default: () => h('button', 'This week'), right: () => h('button', 'Export') }),
      ),
    )
    await expect.poll(() => document.querySelectorAll('.on-stage .editor-pill').length).toBe(2)
    expect(document.querySelector('.on-stage')!.getAttribute('data-placement')).toBe('stage')
  })

  it('draws a table in a card with no frame of its own, unless it’s given one', async () => {
    await mountDashboard()
    await expect.poll(tables).toEqual(['none', 'outline'])
  })

  it('is flush when it says so: outlined cards, and a toolbar with no pills', async () => {
    await mountDashboard({ variant: 'flush' })
    await expect.poll(() => variantOf('.dashboard-panel')).toBe('flush')
    expect(variantOf('.dashboard-navbar')).toBe('flush')
    expect(variantOf('.stat-tile')).toBe('outline')
    expect(cards()).toEqual(['outline', 'outline'])
    expect(document.querySelector('.dashboard-toolbar .editor-pill')).toBeNull()
  })

  it('lets the sidebar sit its own way, the panels the group’s', async () => {
    await mountDashboard({ variant: 'floating' }, { variant: 'inset' })
    await expect.poll(() => variantOf('.dashboard-sidebar')).toBe('inset')
    expect(variantOf('.dashboard-panel')).toBe('floating')
  })

  it('leaves a card outside a dashboard outlined', async () => {
    await mountInApp(() => [h(Card, { title: 'Alone' }, () => 'Body'), h(StatTile, { label: 'Readers', value: '12' })])
    await expect.poll(cards).toEqual(['outline'])
    expect(variantOf('.stat-tile')).toBe('outline')
  })
})
