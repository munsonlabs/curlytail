import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, nextTick, ref, type Plugin } from 'vue'
import DashboardGroup from '@/components/dashboard/DashboardGroup/DashboardGroup.vue'
import DashboardNavbar from '@/components/dashboard/DashboardNavbar/DashboardNavbar.vue'
import DashboardPanel from '@/components/dashboard/DashboardPanel/DashboardPanel.vue'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar/DashboardSidebar.vue'
import type { DashboardNavItem } from '@/types/dashboard'
import { cameToRest } from '../animations'
import { mountInApp, stubRouter } from '../mount'

const KEY = 'pegboard-test:dashboard'
const NAV: DashboardNavItem[] = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Inbox', icon: 'i-lucide-inbox', badge: 3 },
  { label: 'Customers', icon: 'i-lucide-users' },
  { type: 'label', label: 'Workspace' },
  { label: 'Reports', icon: 'i-lucide-chart-column' },
  { label: 'Settings', icon: 'i-lucide-settings' },
  { label: 'Help', icon: 'i-lucide-life-buoy' },
]

function mountDashboard(
  sidebarProps: Record<string, unknown> = {},
  groupProps: Record<string, unknown> = { persistent: false },
  plugins: Plugin[] = [],
) {
  return mountInApp(
    () =>
      h('div', { style: 'width: 100%; height: 480px' }, [
        h(DashboardGroup, groupProps, () => [
          h(
            DashboardSidebar,
            { items: NAV, resizable: true, collapsible: true, ...sidebarProps },
            {
              footer: () => h('p', 'Signed in as Ada'),
            },
          ),
          h(DashboardPanel, null, { header: () => h(DashboardNavbar, { title: 'Home' }) }),
        ]),
      ]),
    plugins,
  )
}

const sidebar = () => document.querySelector<HTMLElement>('.dashboard-sidebar')
const handle = () => page.getByRole('separator', { name: 'Resize the sidebar' })

afterEach(() => {
  localStorage.removeItem(`${KEY}:sidebar:width`)
  localStorage.removeItem(`${KEY}:sidebar:collapsed`)
  return page.viewport(1280, 900)
})

describe('DashboardSidebar', () => {
  it('is its rail at a phone’s width, and nothing folds it away or closes it', async () => {
    await page.viewport(390, 844)
    await mountDashboard({ collapsed: false })
    await expect.element(page.getByRole('button', { name: 'Home' })).toBeVisible()
    expect(sidebar()!.hasAttribute('data-rail')).toBe(true)
    expect(sidebar()!.getBoundingClientRect().width).toBeCloseTo(56, -1)
    await expect.element(page.getByRole('button', { name: /sidebar/ })).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Close' })).not.toBeInTheDocument()
    await expect.element(handle()).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('heading', { name: 'Home' }).click()
    await expect.element(page.getByRole('button', { name: 'Inbox (3)' })).toBeVisible()
    expect(sidebar()!.hasAttribute('data-rail')).toBe(true)
  })

  it('folds to its rail from the navbar’s button, and back from its model', async () => {
    const collapsed = ref(false)
    await mountInApp(() =>
      h('div', { style: 'height: 480px' }, [
        h(DashboardGroup, { persistent: false }, () => [
          h(DashboardSidebar, {
            items: NAV,
            collapsible: true,
            collapsed: collapsed.value,
            'onUpdate:collapsed': (value: boolean | null) => (collapsed.value = !!value),
          }),
          h(DashboardPanel, null, { header: () => h(DashboardNavbar, { title: 'Home' }) }),
        ]),
      ]),
    )
    await page.getByRole('button', { name: 'Collapse the sidebar' }).click()
    expect(collapsed.value).toBe(true)
    await expect.poll(() => sidebar()!.hasAttribute('data-rail')).toBe(true)
    await expect.element(page.getByRole('button', { name: 'Expand the sidebar' })).toHaveAttribute('aria-expanded', 'false')
    collapsed.value = false
    await nextTick()
    await expect.poll(() => sidebar()!.hasAttribute('data-rail')).toBe(false)
    await expect.element(page.getByRole('button', { name: 'Collapse the sidebar' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('keeps its width and its fold in its group, and starts from them next time', async () => {
    const first = await mountDashboard({}, { storageKey: KEY })
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '240')
    handle().element().focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '272')
    await first.unmount()
    const second = await mountDashboard({}, { storageKey: KEY })
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '272')
    expect(sidebar()!.getBoundingClientRect().width).toBeCloseTo(272, 0)
    await page.getByRole('button', { name: 'Collapse the sidebar' }).click()
    await second.unmount()
    await mountDashboard({}, { storageKey: KEY })
    await expect.poll(() => sidebar()?.hasAttribute('data-rail')).toBe(true)
  })

  it('folds when it’s dragged narrow, and opens when it’s dragged out again', async () => {
    await mountDashboard()
    await expect.element(handle()).toBeVisible()
    const element = handle().element()
    const { left, width, top } = element.getBoundingClientRect()
    const at = (x: number) => ({ bubbles: true, button: 0, clientX: x, clientY: top + 100, pointerId: 1, isPrimary: true })
    const x = left + width / 2
    element.dispatchEvent(new PointerEvent('pointerdown', at(x)))
    window.dispatchEvent(new PointerEvent('pointermove', at(x - 60)))
    await expect.poll(() => sidebar()!.getBoundingClientRect().width).toBeCloseTo(200, 0)
    window.dispatchEvent(new PointerEvent('pointermove', at(x - 180)))
    await expect.poll(() => sidebar()!.hasAttribute('data-rail')).toBe(true)
    window.dispatchEvent(new PointerEvent('pointermove', at(x + 20)))
    await expect.poll(() => sidebar()!.hasAttribute('data-rail')).toBe(false)
    window.dispatchEvent(new PointerEvent('pointerup', at(x + 20)))
    await expect.poll(() => sidebar()!.getBoundingClientRect().width).toBeCloseTo(260, 0)
  })

  it('on a phone with tabs, shows the first places as tabs and the rest, and its foot, in More', async () => {
    await page.viewport(390, 844)
    const picked: string[] = []
    await mountDashboard({ mobile: 'tabs', onSelect: (item: DashboardNavItem) => picked.push(item.label) })
    const tabs = page.getByRole('navigation', { name: 'Main' })
    await expect.element(tabs.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('button').elements()).toHaveLength(5)
    for (const name of ['Inbox (3)', 'Customers', 'Reports', 'More']) await expect.element(tabs.getByRole('button', { name })).toBeVisible()
    await expect.element(tabs.getByRole('button', { name: 'Settings' })).not.toBeInTheDocument()
    expect(sidebar()).toBeNull()
    await tabs.getByRole('button', { name: 'More' }).click()
    // A sheet, as every menu is on a phone.
    const more = page.getByRole('dialog', { name: 'More' })
    await expect.element(more.getByText('Signed in as Ada')).toBeVisible()
    await expect.element(more.getByText('Workspace')).toBeVisible()
    expect(document.querySelector('.editor-sheet')).not.toBeNull()
    await cameToRest('.editor-sheet')
    await more.getByRole('button', { name: 'Settings' }).click()
    expect(picked).toEqual(['Settings'])
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(tabs.getByRole('button', { name: 'More' })).toHaveFocus()
  })

  it('on a phone with tabs, marks More when the router says the page is in it', async () => {
    await page.viewport(390, 844)
    const routed = NAV.map((item) => (item.type ? item : { ...item, active: undefined, to: { name: item.label.toLowerCase() } }))
    await mountDashboard({ items: routed, mobile: 'tabs' }, { persistent: false }, [stubRouter(vi.fn(), 'help')])
    const tabs = page.getByRole('navigation', { name: 'Main' })
    await expect.element(tabs.getByRole('button', { name: 'More' })).toHaveAttribute('data-holds-current')
    await expect.element(tabs.getByRole('link', { name: 'Customers' })).not.toHaveAttribute('aria-current')
  })
})
