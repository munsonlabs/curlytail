import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDrawer from '@/components/base/BaseDrawer/BaseDrawer.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import BaseSlideover from '@/components/base/BaseSlideover/BaseSlideover.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

describe('BaseModal', () => {
  it('is a dialog named by its title, its × closing it', async () => {
    const open = ref(true)
    await mountInApp(() =>
      h(
        BaseModal,
        {
          open: open.value,
          'onUpdate:open': (next?: boolean) => (open.value = !!next),
          title: 'New page',
          description: 'Give it a name.',
          ui: { title: 'new-page-title', close: 'new-page-close' },
        },
        { body: () => h('input', { 'aria-label': 'Name' }), footer: () => h(BaseButton, { label: 'Create' }) },
      ),
    )
    const dialog = page.getByRole('dialog', { name: 'New page' })
    await expect.element(dialog).toBeVisible()
    await expect.element(dialog).toHaveAccessibleDescription('Give it a name.')
    await expect.element(dialog.getByText('New page')).toHaveClass('new-page-title')
    await expect.element(page.getByRole('button', { name: 'Close' })).toHaveClass('new-page-close')
    await page.getByRole('button', { name: 'Close' }).click()
    await expect.poll(() => open.value).toBe(false)
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the focus inside it, and stays on Escape when it isn’t dismissible', async () => {
    const refused = vi.fn()
    await mountInApp(() => [
      h('button', 'On the page'),
      h(
        BaseModal,
        { open: true, title: 'Saving', dismissible: false, 'onClose:prevent': refused },
        { body: () => h('input', { 'aria-label': 'Name' }) },
      ),
    ])
    await expect.element(page.getByRole('dialog', { name: 'Saving' })).toBeVisible()
    await page.getByRole('textbox', { name: 'Name' }).click()
    for (let press = 0; press < 3; press++) await userEvent.keyboard('{Tab}')
    expect(document.querySelector('[role="dialog"]')!.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => refused).toHaveBeenCalled()
    await expect.element(page.getByRole('dialog', { name: 'Saving' })).toBeVisible()
  })
})

describe('BaseDrawer', () => {
  it('slides up from the bottom, named by its title, and closes on Escape', async () => {
    const open = ref(true)
    await mountInApp(() =>
      h(
        BaseDrawer,
        { open: open.value, 'onUpdate:open': (next?: boolean) => (open.value = !!next), title: 'Share', close: true },
        { body: () => h('p', 'The link') },
      ),
    )
    await expect.element(page.getByRole('dialog', { name: 'Share' })).toBeVisible()
    await expect.element(page.getByText('The link')).toBeVisible()
    await cameToRest('.base-drawer')
    const box = document.querySelector('.base-drawer')!.getBoundingClientRect()
    expect(Math.round(box.bottom)).toBe(window.innerHeight)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => open.value).toBe(false)
  })

  it('settles at its first snap point', async () => {
    const reached = ref<number | string | null>(0.5)
    await mountInApp(() =>
      h(
        BaseDrawer,
        {
          open: true,
          title: 'Layers',
          snapPoints: [0.5, 1],
          activeSnapPoint: reached.value,
          'onUpdate:activeSnapPoint': (next?: number | string | null) => (reached.value = next ?? null),
        },
        { body: () => h('p', 'The layers') },
      ),
    )
    await expect.element(page.getByText('The layers')).toBeVisible()
    await cameToRest('.base-drawer')
    const top = () => document.querySelector('.base-drawer')!.getBoundingClientRect().top
    await expect.poll(() => Math.abs(top() - window.innerHeight * 0.5)).toBeLessThan(window.innerHeight * 0.1)
  })
})

describe('BaseSlideover', () => {
  it('is a panel at its side, with a × of its own and its body under its head', async () => {
    const open = ref(true)
    await mountInApp(() =>
      h(
        BaseSlideover,
        {
          open: open.value,
          'onUpdate:open': (next?: boolean) => (open.value = !!next),
          side: 'end',
          title: 'History',
          description: 'Every published version.',
          ui: { content: 'history-panel', title: 'history-title', close: 'history-close' },
        },
        { body: () => h('p', 'Version 1') },
      ),
    )
    const panel = page.getByRole('dialog', { name: 'History' })
    await expect.element(panel).toHaveAccessibleDescription('Every published version.')
    await expect.element(panel).toHaveClass('history-panel')
    await expect.element(panel.getByText('History', { exact: true })).toHaveClass('history-title')
    await expect.element(page.getByRole('button', { name: 'Close' })).toHaveClass('history-close')
    await cameToRest('.base-slideover')
    const box = panel.element().getBoundingClientRect()
    expect(Math.round(box.right)).toBe(window.innerWidth)
    expect(document.querySelector('.base-slideover [data-slot="handle"]')).toBeNull()
    await page.getByRole('button', { name: 'Close' }).click()
    await expect.poll(() => open.value).toBe(false)
  })

  it('draws its own content, closed from inside it', async () => {
    const open = ref(true)
    await mountInApp(() =>
      h(
        BaseSlideover,
        {
          open: open.value,
          'onUpdate:open': (next?: boolean) => (open.value = !!next),
          side: 'end',
          inset: true,
          transition: false,
          title: 'Feed',
        },
        { content: ({ close }: { close: () => void }) => h(BaseButton, { label: 'Done', onClick: close }) },
      ),
    )
    await expect.element(page.getByRole('dialog', { name: 'Feed' })).toBeVisible()
    await page.getByRole('button', { name: 'Done' }).click()
    await expect.poll(() => open.value).toBe(false)
  })
})
