import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BasePopover from '@/components/base/BasePopover/BasePopover.vue'
import BaseTooltip from '@/components/base/BaseTooltip/BaseTooltip.vue'
import { cameToRest } from '../animations'
import { mountInApp, stubRouter } from '../mount'

describe('BaseTooltip', () => {
  it('names what’s pointed at, with its keys, and goes on Escape', async () => {
    await mountInApp(() =>
      h(BaseTooltip, { text: 'Undo', kbds: ['meta', 'z'], delayDuration: 0 }, () => h(BaseButton, { icon: 'i-lucide-undo-2', 'aria-label': 'Undo' })),
    )
    await page.getByRole('button', { name: 'Undo' }).hover()
    await expect.element(page.getByRole('tooltip', { name: /Undo/ })).toBeInTheDocument()
    expect(document.querySelector('[data-slot="kbds"]')!.textContent).toMatch(/(⌘|Ctrl)Z/)
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
  })

  it('names what’s focused too, and shows nothing with nothing to say', async () => {
    await mountInApp(() => [
      h(BaseTooltip, { text: 'Redo', delayDuration: 0 }, () => h('button', 'Again')),
      h(BaseTooltip, { delayDuration: 0 }, () => h('button', 'Plain')),
    ])
    page.getByRole('button', { name: 'Again' }).element().focus()
    await expect.element(page.getByRole('tooltip', { name: 'Redo' })).toBeInTheDocument()
    page.getByRole('button', { name: 'Plain' }).element().focus()
    // The focus moving closes Redo's as it would open Plain's: once Redo's has gone, Plain's would be there.
    await expect.element(page.getByRole('tooltip', { name: 'Redo' })).not.toBeInTheDocument()
    expect(document.querySelector('[role="tooltip"]')).toBeNull()
  })
})

describe('BasePopover', () => {
  it('opens from its trigger below it, and closes on Escape with the focus back on the trigger', async () => {
    await mountInApp(() =>
      h(BasePopover, null, {
        default: () => h('button', 'Colour'),
        content: () => h('p', 'The picker'),
      }),
    )
    await page.getByRole('button', { name: 'Colour' }).click()
    await expect.element(page.getByText('The picker')).toBeVisible()
    expect(document.querySelector('.base-popover')!.getAttribute('data-side')).toBe('bottom')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('The picker')).not.toBeInTheDocument()
    expect(document.activeElement?.textContent).toBe('Colour')
  })

  it('stays open when it isn’t dismissible, saying so', async () => {
    const prevented = vi.fn()
    await mountInApp(() => h(BasePopover, { open: true, dismissible: false, 'onClose:prevent': prevented }, { content: () => h('p', 'A tour step') }))
    await expect.element(page.getByText('A tour step')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    expect(prevented).toHaveBeenCalled()
    await expect.element(page.getByText('A tour step')).toBeVisible()
  })

  it('sits against a reference instead of a trigger: a point, as a right-click opens it', async () => {
    const point = { getBoundingClientRect: () => new DOMRect(300, 200, 0, 0) }
    await mountInApp(() =>
      h(
        BasePopover,
        { open: true, reference: point, content: { side: 'bottom', align: 'start', sideOffset: 0 } },
        { content: () => h('p', 'At the point') },
      ),
    )
    await expect.element(page.getByText('At the point')).toBeVisible()
    await cameToRest('.base-popover')
    const box = () => document.querySelector('.base-popover')!.getBoundingClientRect()
    await expect.poll(() => box().left).toBeCloseTo(300, -0.5)
    await expect.poll(() => box().top).toBeCloseTo(200, -0.5)
  })
})

describe('BaseDropdownMenu', () => {
  const opened = vi.fn()
  const themed = vi.fn()
  const items = [
    [
      { label: 'Open', icon: 'i-lucide-images', kbds: ['meta', 'o'], onSelect: opened },
      { label: 'Gone', disabled: true },
    ],
    [
      { label: 'Theme', icon: 'i-lucide-sun', children: [{ label: 'Dark', type: 'checkbox' as const, checked: true, onSelect: themed }] },
      { label: 'Delete', color: 'error' as const },
    ],
  ]

  it('opens as a menu of its items in groups, each with its keys, and runs the one picked', async () => {
    await mountInApp(() => h(BaseDropdownMenu, { items }, () => h(BaseButton, { label: 'More' })))
    await page.getByRole('button', { name: 'More' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    expect(document.querySelectorAll('[role="menu"] [role="group"]')).toHaveLength(2)
    await expect.element(page.getByRole('menuitem', { name: 'Gone' })).toHaveAttribute('aria-disabled', 'true')
    await page.getByRole('menuitem', { name: /Open/ }).click()
    expect(opened).toHaveBeenCalledOnce()
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })

  it('follows an item’s route, marks the one the page is on, and says more under an item’s label', async () => {
    const pushed = vi.fn()
    const links = [
      { label: 'Home', to: { name: 'home' } },
      { label: 'Settings', to: { name: 'settings' }, description: 'Apps and fonts' },
    ]
    await mountInApp(() => h(BaseDropdownMenu, { items: links }, () => h(BaseButton, { label: 'Go' })), [stubRouter(pushed, 'home')])
    await page.getByRole('button', { name: 'Go' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Home' })).toHaveAttribute('data-active')
    const settings = page.getByRole('menuitem', { name: 'Settings Apps and fonts' })
    await expect.element(settings).toHaveAttribute('href', '#/settings')
    await settings.click()
    expect(pushed).toHaveBeenCalledWith({ name: 'settings' })
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })

  it('opens a submenu from the keyboard, its checked item ticked', async () => {
    await mountInApp(() => h(BaseDropdownMenu, { items }, () => h(BaseButton, { label: 'More' })))
    await page.getByRole('button', { name: 'More' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await userEvent.keyboard('{ArrowRight}')
    const dark = page.getByRole('menuitemcheckbox', { name: 'Dark' })
    await expect.element(dark).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    expect(themed).toHaveBeenCalledOnce()
  })
})
