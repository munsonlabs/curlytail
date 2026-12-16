import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { useDirection } from 'reka-ui'
import BaseBreadcrumb from '@/components/base/BaseBreadcrumb/BaseBreadcrumb.vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseSplitPanes from '@/components/base/BaseSplitPanes/BaseSplitPanes.vue'
import BaseTabs from '@/components/base/BaseTabs/BaseTabs.vue'
import { mountInApp } from '../mount'

const RIGHT_TO_LEFT = { dir: 'rtl' }
const box = (element: Element) => element.getBoundingClientRect()

afterEach(() => document.documentElement.removeAttribute('dir'))

describe('Right to left', () => {
  it('gives BaseApp’s dir to its root and to Reka UI, whose tabs then step with the arrows toward the line’s end', async () => {
    const SaysItsDirection = defineComponent(() => {
      const direction = useDirection()
      return () => h('output', direction.value)
    })
    const items = [
      { label: 'Design', value: 'design' },
      { label: 'Code', value: 'code' },
    ]
    await mountInApp(() => [h(SaysItsDirection), h(BaseTabs, { items, content: false })], [], RIGHT_TO_LEFT)
    expect(document.querySelector('.editor-app')).toHaveAttribute('dir', 'rtl')
    await expect.element(page.getByRole('status')).toHaveTextContent('rtl')
    const [design, code] = [page.getByRole('tab', { name: 'Design' }), page.getByRole('tab', { name: 'Code' })]
    expect(box(code.element()).right).toBeLessThanOrEqual(box(design.element()).left)
    design.element().focus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(code).toHaveFocus()
  })

  it('takes the page’s <html dir> when it isn’t given one', async () => {
    document.documentElement.dir = 'rtl'
    await mountInApp(() => h('p', 'Hello'))
    await expect.poll(() => document.querySelector('.editor-app')?.getAttribute('dir')).toBe('rtl')
  })

  it('opens a menu’s submenu toward the start, its chevron pointing there', async () => {
    const items = [[{ label: 'Theme', children: [{ label: 'Dark' }, { label: 'Light' }] }]]
    const middle = 'display: flex; justify-content: center'
    await mountInApp(() => h('div', { style: middle }, [h(BaseDropdownMenu, { items }, () => h(BaseButton, { label: 'More' }))]), [], RIGHT_TO_LEFT)
    await page.getByRole('button', { name: 'More' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    const theme = page.getByRole('menuitem', { name: 'Theme' })
    expect(getComputedStyle(theme.element().querySelector('[data-slot="itemTrailingIcon"]')!).scale).toBe('-1 1')
    await userEvent.keyboard('{ArrowDown}{ArrowLeft}')
    const dark = page.getByRole('menuitem', { name: 'Dark' })
    await expect.element(dark).toBeVisible()
    const [menu, submenu] = [...document.querySelectorAll('[role="menu"]')]
    // Overlapping its menu's edge a little, as a submenu does.
    expect(box(submenu).right).toBeLessThan(box(menu).left + 8)
  })

  it('moves a split pane’s handle the way its arrow points, the first pane on the right', async () => {
    const panes = [
      { id: 'layers', label: 'Layers', size: 30 },
      { id: 'canvas', label: 'Canvas', size: 70 },
    ]
    await mountInApp(
      () => h('div', { style: 'width: 600px; height: 300px' }, [h(BaseSplitPanes, { panes }, { layers: () => 'Layers', canvas: () => 'Canvas' })]),
      [],
      RIGHT_TO_LEFT,
    )
    const [layers, canvas] = document.querySelectorAll('[data-slot="pane"]')
    expect(box(layers).left).toBeGreaterThan(box(canvas).left)
    const handle = page.getByRole('separator', { name: 'Resize Layers' })
    handle.element().focus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => Number(handle.element().getAttribute('aria-valuenow'))).toBeGreaterThan(30)
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.poll(() => Number(handle.element().getAttribute('aria-valuenow'))).toBeLessThan(30)
  })

  it('points a breadcrumb’s separator toward the end, the next step at its left', async () => {
    await mountInApp(() => h(BaseBreadcrumb, { items: [{ label: 'Home', onSelect: () => {} }, { label: 'Customers' }] }), [], RIGHT_TO_LEFT)
    const trail = page.getByRole('navigation', { name: 'Breadcrumb' })
    const separator = trail.element().querySelector('[data-slot="separator"] svg')!
    expect(getComputedStyle(separator).scale).toBe('-1 1')
    expect(box(trail.getByText('Customers').element()).right).toBeLessThanOrEqual(box(separator).left)
    expect(box(separator).right).toBeLessThanOrEqual(box(trail.getByRole('button', { name: 'Home' }).element()).left)
  })
})
