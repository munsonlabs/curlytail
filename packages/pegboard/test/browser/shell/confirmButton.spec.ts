import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { computed, defineComponent, h } from 'vue'
import { BaseButton, BaseDropdownMenu, ConfirmButton, useConfirmItem } from '@/index'
import { mountInApp } from '../mount'

describe('ConfirmButton, an icon alone', () => {
  it('says what it does in its tooltip and to a screen reader, then what it asks, and acts on the second click', async () => {
    const confirm = vi.fn()
    await mountInApp(() =>
      h(ConfirmButton, {
        label: 'Delete the draft',
        question: 'Delete the draft?',
        tooltip: 'Delete the draft: the published one stays',
        askingTooltip: 'Click again to delete it',
        icon: 'i-lucide-x',
        iconOnly: true,
        size: 'xs',
        onConfirm: confirm,
      }),
    )
    const button = page.getByRole('button', { name: 'Delete the draft' })
    await expect.element(button).toHaveAttribute('data-size', 'xs')
    expect(button.element().textContent?.trim()).toBe('')
    const focus = () => (document.querySelector('.base-button') as HTMLElement).focus()
    focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Delete the draft: the published one stays')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('button', { name: 'Delete the draft?' })).toBeVisible()
    // The first tooltip goes before the next opens: open while it's leaving, it would close the next.
    await expect.poll(() => document.querySelector('[role="tooltip"]')).toBeNull()
    ;(document.activeElement as HTMLElement).blur()
    focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Click again to delete it')
    expect(confirm).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(confirm).toHaveBeenCalledOnce()
  })

  it('says its label in its tooltip when it isn’t given one, and passes loading on to its button', async () => {
    await mountInApp(() => [
      h(ConfirmButton, { label: 'Take it off', icon: 'i-lucide-x', iconOnly: true }),
      h(ConfirmButton, { label: 'Taking it off', icon: 'i-lucide-x', iconOnly: true, loading: true }),
    ])
    await expect.element(page.getByRole('button', { name: 'Taking it off' })).toHaveAttribute('data-loading', 'true')
    ;(page.getByRole('button', { name: 'Take it off' }).element() as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Take it off')
  })
})

describe('useConfirmItem', () => {
  it('turns its menu item into the question once it’s picked, and acts when it’s picked again', async () => {
    const remove = vi.fn()
    const Menu = defineComponent(() => {
      const deleting = useConfirmItem({ label: 'Delete', question: 'Delete it?', color: 'error' }, remove)
      const items = computed(() => [deleting.item.value])
      return () => h(BaseDropdownMenu, { items: items.value }, () => h(BaseButton, { label: 'More' }))
    })
    await mountInApp(() => h(Menu))
    await page.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    expect(remove).not.toHaveBeenCalled()
    await page.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name: 'Delete it?' }).click()
    expect(remove).toHaveBeenCalledOnce()
  })
})
