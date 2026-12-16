import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseBreadcrumb from '@/components/base/BaseBreadcrumb/BaseBreadcrumb.vue'
import { mountInApp, stubRouter } from '../mount'

describe('BaseBreadcrumb', () => {
  it('links back to each step, the last where the page is', async () => {
    const push = vi.fn()
    const onSelect = vi.fn()
    await mountInApp(
      () =>
        h(BaseBreadcrumb, {
          items: [{ label: 'Home', to: { name: 'home' } }, { label: 'Customers', onSelect }, { label: 'Ada Lovelace' }],
        }),
      [stubRouter(push)],
    )
    const trail = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect.element(trail.getByText('Ada Lovelace')).toHaveAttribute('aria-current', 'page')
    await trail.getByRole('link', { name: 'Home' }).click()
    expect(push).toHaveBeenCalledWith({ name: 'home' })
    await trail.getByRole('button', { name: 'Customers' }).click()
    expect(onSelect).toHaveBeenCalledOnce()
  })
})
