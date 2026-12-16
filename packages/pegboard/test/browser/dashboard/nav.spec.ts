import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h, type Plugin } from 'vue'
import DashboardNav from '@/components/dashboard/DashboardNav/DashboardNav.vue'
import type { DashboardNavItem } from '@/types/dashboard'
import { mountInApp, stubRouter } from '../mount'

const ITEMS: DashboardNavItem[] = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Inbox', icon: 'i-lucide-inbox', badge: 2 },
  { type: 'label', label: 'Workspace' },
  { label: 'Projects', icon: 'i-lucide-folder', children: [{ label: 'Website' }, { label: 'Brand' }] },
  { label: 'Reports', icon: 'i-lucide-chart-column' },
]

const mountNav = async (props: Record<string, unknown> = {}, plugins: Plugin[] = []) =>
  await mountInApp(() => h('div', { style: 'width: 240px' }, [h(DashboardNav, { items: ITEMS, ...props })]), plugins)

describe('DashboardNav', () => {
  it('marks the current place, and only it', async () => {
    await mountNav()
    await expect.element(page.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('button', { name: 'Reports' })).not.toHaveAttribute('aria-current')
    await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  })

  it('moves along its links with the arrows, past the headings', async () => {
    await mountNav()
    page.getByRole('button', { name: 'Home' }).element().focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('button', { name: 'Inbox' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('button', { name: 'Projects' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect.element(page.getByRole('button', { name: 'Reports' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    await expect.element(page.getByRole('button', { name: 'Home' })).toHaveFocus()
  })

  it('says what was picked, and opens a group under its parent', async () => {
    const select = vi.fn()
    const onSelect = vi.fn()
    await mountInApp(() => h(DashboardNav, { items: [{ label: 'Inbox', onSelect }, ...ITEMS.slice(3)], onSelect: select }))
    await page.getByRole('button', { name: 'Inbox' }).click()
    expect(onSelect).toHaveBeenCalledOnce()
    expect(select.mock.calls[0][0].label).toBe('Inbox')
    await expect.element(page.getByRole('button', { name: 'Website' })).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Projects' }).click()
    await expect.element(page.getByRole('button', { name: 'Projects' })).toHaveAttribute('aria-expanded', 'true')
    await page.getByRole('button', { name: 'Website' }).click()
    expect(select.mock.calls.at(-1)![0].label).toBe('Website')
  })

  it('as a rail, names each icon and opens a group beside it', async () => {
    const select = vi.fn()
    await mountNav({ collapsed: true, onSelect: select })
    await expect.element(page.getByRole('button', { name: 'Inbox (2)' })).toBeVisible()
    await expect.element(page.getByText('Workspace')).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Projects' }).click()
    const flyout = page.getByRole('navigation', { name: 'Projects' })
    await expect.element(flyout).toBeVisible()
    await flyout.getByRole('button', { name: 'Brand' }).click()
    expect(select.mock.calls[0][0].label).toBe('Brand')
    await expect.element(flyout).not.toBeInTheDocument()
  })

  it('goes through the app’s router, which says where the page is', async () => {
    const push = vi.fn()
    const routed = [
      { label: 'Home', to: { name: 'home' } },
      { label: 'Inbox', to: { name: 'inbox' } },
    ]
    await mountNav({ items: routed }, [stubRouter(push, 'inbox')])
    await expect.element(page.getByRole('link', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#/home')
    await page.getByRole('link', { name: 'Home' }).click()
    expect(push).toHaveBeenCalledWith({ name: 'home' })
  })

  it('opens a group holding where the router says the page is, and marks it on the rail', async () => {
    const routed = [
      { label: 'Home', icon: 'i-lucide-house', to: { name: 'home' } },
      {
        label: 'Projects',
        icon: 'i-lucide-folder',
        children: [
          { label: 'Website', to: { name: 'website' } },
          { label: 'Brand', to: { name: 'brand' } },
        ],
      },
    ]
    const { unmount } = await mountNav({ items: routed }, [stubRouter(vi.fn(), 'brand')])
    await expect.element(page.getByRole('button', { name: 'Projects' })).toHaveAttribute('aria-expanded', 'true')
    await expect.element(page.getByRole('link', { name: 'Brand' })).toHaveAttribute('aria-current', 'page')
    await unmount()

    await mountNav({ items: routed, collapsed: true }, [stubRouter(vi.fn(), 'brand')])
    await expect.element(page.getByRole('button', { name: 'Projects' })).toHaveAttribute('data-holds-current')
    await expect.element(page.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('draws a link with `to` as the component it’s given', async () => {
    const RouterLinkish = defineComponent({
      props: { to: { type: String, required: true } },
      setup:
        (props, { slots }) =>
        () =>
          h('a', { href: `/app${props.to}`, 'data-routed': '' }, slots.default?.()),
    })
    await mountNav({ items: [{ label: 'Customers', to: '/customers' }], as: RouterLinkish })
    await expect.element(page.getByRole('link', { name: 'Customers' })).toHaveAttribute('href', '/app/customers')
  })
})
