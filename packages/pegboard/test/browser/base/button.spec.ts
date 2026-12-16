import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseBadge from '@/components/base/BaseBadge/BaseBadge.vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseKbd from '@/components/base/BaseKbd/BaseKbd.vue'
import BaseSeparator from '@/components/base/BaseSeparator/BaseSeparator.vue'
import BaseSkeleton from '@/components/base/BaseSkeleton/BaseSkeleton.vue'
import { mountInApp, stubRouter } from '../mount'

describe('BaseButton', () => {
  it('is a button named by its label, its icon drawn from pegboard’s own icons with no network', async () => {
    const clicked = vi.fn()
    await mountInApp(() => h(BaseButton, { label: 'Undo', icon: 'i-lucide-undo-2', onClick: clicked }))
    const button = page.getByRole('button', { name: 'Undo' })
    await button.click()
    expect(clicked).toHaveBeenCalledOnce()
    expect(button.element().querySelector('svg[data-slot="leadingIcon"] path')).not.toBeNull()
  })

  it('spins and can’t be clicked while it’s loading', async () => {
    const clicked = vi.fn()
    await mountInApp(() => h(BaseButton, { label: 'Save', loading: true, onClick: clicked }))
    const button = page.getByRole('button', { name: 'Save' })
    await expect.element(button).toBeDisabled()
    expect(button.element().querySelector('.base-button-spinner')).not.toBeNull()
  })

  it('stays marked disabled as a menu’s trigger, and isn’t lit while it’s hovered', async () => {
    await mountInApp(() =>
      h(BaseDropdownMenu, { items: [{ label: 'Duplicate' }] }, () => h(BaseButton, { label: 'Actions', variant: 'ghost', disabled: true })),
    )
    const button = page.getByRole('button', { name: 'Actions' })
    await expect.element(button).toHaveAttribute('data-disabled')
    await button.hover({ force: true })
    expect(getComputedStyle(button.element()).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })

  it('is sized by the custom properties set around it, an icon alone by its own', async () => {
    const pill = '--base-button-height: 1.75rem; --base-button-icon-alone-size: 1.375rem; --base-button-icon-alone-padding: 0'
    await mountInApp(() =>
      h('div', { style: pill }, [h(BaseButton, { label: 'Publish' }), h(BaseButton, { icon: 'i-lucide-undo-2', 'aria-label': 'Undo' })]),
    )
    await expect.element(page.getByRole('button', { name: 'Publish' })).toBeVisible()
    expect(getComputedStyle(page.getByRole('button', { name: 'Publish' }).element()).height).toBe('28px')
    const undo = getComputedStyle(page.getByRole('button', { name: 'Undo' }).element())
    expect([undo.width, undo.height]).toEqual(['22px', '22px'])
  })

  it('quietens a neutral icon alone, but a solid one, to the quiet colour set around it', async () => {
    await mountInApp(() =>
      h('div', { style: '--base-button-quiet-color: rgb(1, 2, 3)' }, [
        h(BaseButton, { icon: 'i-lucide-undo-2', color: 'neutral', variant: 'ghost', 'aria-label': 'Undo' }),
        h(BaseButton, { icon: 'i-lucide-plus', color: 'neutral', 'aria-label': 'Add' }),
        h(BaseButton, { icon: 'i-lucide-info', variant: 'ghost', 'aria-label': 'Hint' }),
        h(BaseButton, { icon: 'i-lucide-plus', label: 'New', color: 'neutral', variant: 'ghost' }),
      ]),
    )
    const undo = page.getByRole('button', { name: 'Undo' })
    await expect.element(undo).toHaveAttribute('data-icon-alone')
    expect(getComputedStyle(undo.element()).color).toBe('rgb(1, 2, 3)')
    for (const name of ['Add', 'Hint', 'New']) expect(getComputedStyle(page.getByRole('button', { name }).element()).color).not.toBe('rgb(1, 2, 3)')
    await expect.element(page.getByRole('button', { name: 'New' })).not.toHaveAttribute('data-icon-alone')
  })

  it('is a link with `href`, and drawn in its colour and variant', async () => {
    await mountInApp(() => [h(BaseButton, { label: 'Docs', href: '#docs', variant: 'link' }), h(BaseButton, { label: 'Delete', color: 'error' })])
    await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '#docs')
    const deleting = getComputedStyle(page.getByRole('button', { name: 'Delete' }).element())
    expect(deleting.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })
})

describe('BaseButton as a link', () => {
  const pushed = vi.fn()
  const mountWithRouter = (view: () => ReturnType<typeof h>[]) => mountInApp(view, [stubRouter(pushed)])

  it('follows a route through the app’s router, and opens another site in a new tab apart from it', async () => {
    pushed.mockClear()
    await mountWithRouter(() => [
      h(BaseButton, { label: 'Settings', to: { name: 'settings' } }),
      h(BaseButton, { label: 'Docs', to: 'https://example.com/docs', target: '_blank' }),
    ])
    const settings = page.getByRole('link', { name: 'Settings' })
    await expect.element(settings).toHaveAttribute('href', '#/settings')
    await settings.click()
    expect(pushed).toHaveBeenCalledWith({ name: 'settings' })

    const docs = page.getByRole('link', { name: 'Docs' })
    await expect.element(docs).toHaveAttribute('href', 'https://example.com/docs')
    await expect.element(docs).toHaveAttribute('rel', 'noopener noreferrer')
    await expect.element(docs).toHaveAttribute('target', '_blank')
  })

  it('goes nowhere while it’s disabled, and is left out of the tab order', async () => {
    pushed.mockClear()
    const clicked = vi.fn()
    await mountWithRouter(() => [h(BaseButton, { label: 'Settings', to: { name: 'settings' }, disabled: true, onClick: clicked })])
    const settings = page.getByRole('link', { name: 'Settings' })
    await expect.element(settings).toHaveAttribute('aria-disabled', 'true')
    await expect.element(settings).not.toHaveAttribute('href')
    await expect.element(settings).toHaveAttribute('tabindex', '-1')
    await settings.click({ force: true })
    expect(clicked).not.toHaveBeenCalled()
    expect(pushed).not.toHaveBeenCalled()
  })

  it('is a plain link to an address with no router', async () => {
    await mountInApp(() => h(BaseButton, { label: 'Back', to: '#/', ui: { label: 'back-label' } }))
    await expect.element(page.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '#/')
    expect(document.querySelector('.back-label')?.textContent).toBe('Back')
  })
})

describe('BaseKbd, BaseBadge and BaseSkeleton', () => {
  it('draws a key as the keyboard has it, a badge’s label, and a skeleton unseen by a screen reader', async () => {
    await mountInApp(() => [h(BaseKbd, { value: 'shift' }), h(BaseBadge, { label: 'Draft' }), h(BaseSkeleton, { style: 'height: 1rem' })])
    await expect.element(page.getByText('⇧')).toBeVisible()
    await expect.element(page.getByText('Draft')).toBeVisible()
    expect(document.querySelector('.base-skeleton')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('draws a soft key as a menu has it, and a tint of white on a button', async () => {
    await mountInApp(() => [
      h(BaseKbd, { value: 'k', variant: 'soft' }),
      h(BaseButton, { label: 'Send' }, { trailing: () => h(BaseKbd, { value: '↵', variant: 'tint' }) }),
    ])
    expect(getComputedStyle(page.getByText('K').element())).toMatchObject({ height: '18px', boxShadow: 'none', fontWeight: '400' })
    expect(getComputedStyle(page.getByText('↵').element()).backgroundColor).toBe('rgba(255, 255, 255, 0.18)')
  })

  it('draws a quiet badge faint in its colour, its words in it, its icon small; a neutral one grey', async () => {
    await mountInApp(() => [
      h(BaseBadge, { label: 'Release 2 live', icon: 'i-lucide-check', color: 'success', variant: 'quiet' }),
      h(BaseBadge, { label: '3 widgets', color: 'neutral', variant: 'quiet' }),
    ])
    const live = page.getByText('Release 2 live').element().parentElement!
    const count = page.getByText('3 widgets').element().parentElement!
    expect(getComputedStyle(live)).toMatchObject({ height: '24px', fontSize: '12px' })
    expect(getComputedStyle(live.querySelector('.base-badge-icon')!).width).toBe('12px')
    expect(getComputedStyle(live).color).not.toBe(getComputedStyle(count).color)
  })

  it('take the custom properties set around them, and a badge a class for each of its parts', async () => {
    const around = '--base-kbd-height: 1.125rem; --base-kbd-ring: none; --base-badge-font-size: 9px; --base-skeleton-radius: 0px'
    await mountInApp(() =>
      h('div', { style: around }, [
        h(BaseKbd, { value: 'k' }),
        h(BaseBadge, { label: 'Draft', icon: 'i-lucide-check', ui: { label: 'draft-label', leadingIcon: 'draft-icon' } }),
        h(BaseSkeleton),
      ]),
    )
    const key = page.getByText('K').element()
    expect(getComputedStyle(key)).toMatchObject({ height: '18px', minWidth: '18px', boxShadow: 'none' })
    await expect.element(page.getByText('Draft')).toHaveClass('draft-label')
    expect(getComputedStyle(page.getByText('Draft').element()).fontSize).toBe('9px')
    expect(document.querySelector('.draft-icon')).not.toBeNull()
    expect(getComputedStyle(document.querySelector('.base-skeleton')!).borderRadius).toBe('0px')
  })
})

describe('BaseSeparator', () => {
  it('is a separator, upright when it’s vertical', async () => {
    await mountInApp(() => h(BaseSeparator, { orientation: 'vertical' }))
    await expect.element(page.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
  })

  it('takes a class for each of its parts, and its length and thickness from around it', async () => {
    const around = 'display: flex; height: 40px; --base-separator-length: 1.125rem; --base-separator-thickness: 2px'
    await mountInApp(() => h('div', { style: around }, h(BaseSeparator, { orientation: 'vertical', ui: { border: 'rule' } })))
    expect(page.getByRole('separator').element().getBoundingClientRect().height).toBe(18)
    expect(getComputedStyle(document.querySelector('.rule')!).borderInlineStartWidth).toBe('2px')
  })
})
