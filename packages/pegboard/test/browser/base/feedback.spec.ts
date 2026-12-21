import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseAlert from '@/components/base/BaseAlert/BaseAlert.vue'
import BaseEmpty from '@/components/base/BaseEmpty/BaseEmpty.vue'
import { useToaster } from '@/composables/useToaster'
import { mountInApp } from '../mount'

afterEach(() => useToaster().clear())

describe('BaseEmpty', () => {
  it('says what’s missing, with its actions as buttons', async () => {
    const retry = vi.fn()
    await mountInApp(() =>
      h(BaseEmpty, { icon: 'i-lucide-folder-x', title: 'Nothing here', description: 'Make one.', actions: [{ label: 'Try again', onClick: retry }] }),
    )
    await expect.element(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible()
    await page.getByRole('button', { name: 'Try again' }).click()
    expect(retry).toHaveBeenCalledOnce()
  })

  it('takes a class for each of its parts, and its circle’s size from around it', async () => {
    await mountInApp(() =>
      h(
        'div',
        { style: '--base-empty-avatar-size: 2rem' },
        h(BaseEmpty, { icon: 'i-lucide-folder-x', title: 'Nothing here', ui: { avatar: 'none-avatar' } }),
      ),
    )
    await expect.element(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible()
    expect(document.querySelector('.none-avatar')!.getBoundingClientRect().width).toBe(32)
  })
})

describe('BaseToaster', () => {
  it('shows a toast added from anywhere, with its action, until it’s closed', async () => {
    const undo = vi.fn()
    await mountInApp(() => h('p', 'The page'))
    useToaster().add({ title: 'Deleted', description: 'The card', icon: 'i-lucide-check', actions: [{ label: 'Undo', onClick: undo }] })
    await expect.element(page.getByText('Deleted')).toBeVisible()
    await expect.element(page.getByText('The card')).toBeVisible()
    await page.getByRole('button', { name: 'Undo' }).click()
    expect(undo).toHaveBeenCalledOnce()
    await expect.element(page.getByText('Deleted')).not.toBeInTheDocument()
  })

  // Clicked the moment it's there, as someone quick to undo does: a toast that slid in from off the page wasn't there yet.
  it('takes a click on its action while it’s still coming in', async () => {
    await mountInApp(() => h('p', 'The page'))
    for (const title of ['Moved', 'Renamed', 'Deleted', 'Copied', 'Saved']) {
      const undo = vi.fn()
      useToaster().add({ title, actions: [{ label: 'Undo', onClick: undo }] })
      await page.getByRole('button', { name: 'Undo' }).click()
      expect(undo).toHaveBeenCalledOnce()
      await expect.element(page.getByText(title)).not.toBeInTheDocument()
    }
  })

  it('closes one by its ×, and on its own after its duration', async () => {
    await mountInApp(() => h('p', 'The page'))
    const toaster = useToaster()
    toaster.add({ title: 'Saved' })
    toaster.add({ title: 'Copied', duration: 300 })
    await expect.element(page.getByText('Saved')).toBeVisible()
    await expect.element(page.getByText('Copied')).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Close' }).first().click()
    await expect.element(page.getByText('Saved')).not.toBeInTheDocument()
  })
})

describe('BaseAlert', () => {
  it('says what it’s about and more, its description its own slot when given one', async () => {
    await mountInApp(() =>
      h(
        BaseAlert,
        { color: 'warning', variant: 'subtle', icon: 'i-lucide-triangle-alert', title: 'A build draws these differently' },
        { description: () => h('ul', [h('li', 'Hero'), h('li', 'Scores')]) },
      ),
    )
    await expect.element(page.getByText('A build draws these differently')).toBeVisible()
    await expect.element(page.getByRole('listitem').filter({ hasText: 'Scores' })).toBeVisible()
    const alert = document.querySelector('.base-alert')!
    expect(alert.getAttribute('data-color')).toBe('warning')
    expect(alert.querySelector('[data-slot="icon"]')).not.toBeNull()
  })

  it('takes a class for each of its parts, and its padding from around it', async () => {
    await mountInApp(() =>
      h('div', { style: '--base-alert-padding: 4px' }, h(BaseAlert, { title: 'No server', ui: { root: 'server-alert', title: 'server-title' } })),
    )
    await expect.element(page.getByText('No server')).toHaveClass('server-title')
    expect(getComputedStyle(document.querySelector('.server-alert')!).padding).toBe('4px')
  })
})
