import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import EditorChoice from '@/components/fields/EditorChoice/EditorChoice.vue'
import { mountInApp } from '../mount'

const DEVICES = [
  { value: 'phone', label: 'Phone', icon: 'i-lucide-smartphone' },
  { value: 'phone-landscape', label: 'Phone, on its side', icon: 'i-lucide-smartphone', turned: true },
]
const iconOf = (name: string) => page.getByRole('button', { name, exact: true }).element().querySelector('[data-slot="leadingIcon"]')!
const rotation = (element: Element) => getComputedStyle(element).rotate

describe('EditorChoice, in a browser', () => {
  it('lays a turned item’s icon on its side, on its button and its row in the menu', async () => {
    const { unmount } = await mountInApp(() => h(EditorChoice, { items: DEVICES, label: 'Device', modelValue: 'phone' }))
    await expect.element(page.getByRole('button', { name: 'Device: Phone, on its side' })).toBeVisible()
    expect(rotation(iconOf('Device: Phone, on its side'))).toBe('90deg')
    expect(rotation(iconOf('Device: Phone'))).toBe('none')
    await unmount()
    await mountInApp(() => h(EditorChoice, { items: DEVICES, label: 'Device', modelValue: 'phone', as: 'menu' }))
    await page.getByRole('button', { name: 'Device: Phone' }).click()
    const row = page.getByRole('menuitemcheckbox', { name: 'Phone, on its side' })
    await expect.element(row).toBeVisible()
    expect(rotation(row.element().querySelector('[data-slot="itemLeadingIcon"]')!)).toBe('90deg')
  })
})
