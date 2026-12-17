import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import EditorSegmented from '@/components/fields/EditorSegmented/EditorSegmented.vue'
import { mountInApp } from '../mount'

const ORDERS = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
]

describe('EditorSegmented', () => {
  it('picks the item clicked', async () => {
    const order = ref('recent')
    await mountInApp(() =>
      h(EditorSegmented, { label: 'Order', items: ORDERS, modelValue: order.value, 'onUpdate:modelValue': (value: string) => (order.value = value) }),
    )
    await userEvent.click(page.getByRole('radio', { name: 'Name' }))
    expect(order.value).toBe('name')
    await expect.element(page.getByRole('radio', { name: 'Name' })).toHaveAttribute('aria-checked', 'true')
  })

  it('draws only icons when asked, each item named for a screen reader and its label a tooltip', async () => {
    const ALIGNS = [
      { value: 'left', label: 'Left', icon: 'i-lucide-align-left' },
      { value: 'right', label: 'Right', icon: 'i-lucide-align-right' },
    ]
    await mountInApp(() => h(EditorSegmented, { label: 'Align', items: ALIGNS, modelValue: 'left', iconsOnly: true }))
    const right = page.getByRole('radio', { name: 'Right' })
    await expect.element(right).toBeVisible()
    expect(right.element().textContent?.trim()).toBe('')
    await userEvent.hover(right)
    await expect.element(page.getByRole('tooltip', { name: 'Right' })).toBeVisible()
  })

  it('is 28px tall unless it’s md, 32px, its items 26px', async () => {
    await mountInApp(() => [
      h(EditorSegmented, { label: 'Small', items: ORDERS, modelValue: 'recent' }),
      h(EditorSegmented, { label: 'Medium', items: ORDERS, modelValue: 'recent', size: 'md' }),
    ])
    const small = page.getByRole('radiogroup', { name: 'Small' })
    const medium = page.getByRole('radiogroup', { name: 'Medium' })
    await expect.element(medium).toBeVisible()
    expect(small.element().getAttribute('data-size')).toBe('sm')
    expect(small.element().getBoundingClientRect().height).toBe(28)
    expect(medium.element().getBoundingClientRect().height).toBe(32)
    expect(medium.element().querySelector('button')!.getBoundingClientRect().height).toBe(26)
  })
})
