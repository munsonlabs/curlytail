import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import DashboardGroup from '@/components/dashboard/DashboardGroup/DashboardGroup.vue'
import DashboardPanel from '@/components/dashboard/DashboardPanel/DashboardPanel.vue'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar/DashboardSidebar.vue'
import DashboardSwitcher from '@/components/dashboard/DashboardSwitcher/DashboardSwitcher.vue'
import { mountInApp } from '../mount'

const ITEMS = [
  { value: 'acme', label: 'Acme', description: 'Pro plan' },
  { value: 'globex', label: 'Globex', description: 'Free plan' },
]

describe('DashboardSwitcher', () => {
  it('opens its list from the keyboard, the current ticked, and picks another with the arrows', async () => {
    const current = ref('acme')
    await mountInApp(() =>
      h(DashboardSwitcher, { items: ITEMS, modelValue: current.value, 'onUpdate:modelValue': (value?: string) => (current.value = value!) }),
    )
    const trigger = page.getByRole('button', { name: 'Acme' })
    await expect.element(trigger).toBeVisible()
    trigger.element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitemradio', { name: /Acme/ })).toHaveAttribute('aria-checked', 'true')
    await expect.element(page.getByText('Free plan')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => current.value).toBe('globex')
    await expect.element(page.getByRole('button', { name: 'Globex' })).toBeVisible()
  })

  it('folded in a rail, is its logo alone, named, its list opening beside the rail', async () => {
    await mountInApp(() =>
      h('div', { style: 'width: 900px; height: 400px' }, [
        h(DashboardGroup, { persistent: false }, () => [
          h(
            DashboardSidebar,
            { collapsed: true, collapsible: true, items: [{ label: 'Home', icon: 'i-lucide-house' }] },
            { header: () => h(DashboardSwitcher, { items: ITEMS }) },
          ),
          h(DashboardPanel),
        ]),
      ]),
    )
    const trigger = page.getByRole('button', { name: 'Acme: switch to another' })
    await expect.element(trigger).toBeVisible()
    expect(document.querySelector('.dashboard-switcher-text')).toBeNull()
    await trigger.click()
    const menu = document.querySelector('.dashboard-switcher-menu')
    await expect.poll(() => document.querySelector('.dashboard-switcher-menu')?.getAttribute('data-side')).toBe('right')
    const sidebar = document.querySelector('.dashboard-sidebar')!.getBoundingClientRect()
    expect(document.querySelector('.dashboard-switcher-menu')!.getBoundingClientRect().left).toBeGreaterThan(sidebar.right)
    expect(menu).not.toBeUndefined()
  })
})
