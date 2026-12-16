import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import ApiReference from '../../../playground/app/ApiReference/ApiReference.vue'
import { mountInApp } from '../mount'

describe('The playground’s Reference tab', () => {
  it('gives each component a section of labelled groups, its CSS variables folded', async () => {
    await mountInApp(() => h(ApiReference, { names: ['BaseButton', 'BaseKbd'] }))
    const button = page.getByRole('region', { name: 'BaseButton' })
    await expect.element(button.getByRole('heading', { name: '<BaseButton>' })).toBeVisible()
    await expect.element(button.getByRole('heading', { name: /^Props/ })).toBeVisible()
    await expect.element(button.getByRole('table', { name: /^Props/ }).getByRole('rowheader', { name: 'variant' })).toBeVisible()
    await expect.element(button.getByRole('heading', { name: /^Slots/ })).toBeVisible()

    const fold = button.getByText(/^\d+ CSS variables$/)
    await expect.element(fold).toBeVisible()
    await expect.element(button.getByRole('rowheader', { name: '--base-button-height' })).not.toBeInTheDocument()
    await fold.click()
    await expect.element(button.getByRole('rowheader', { name: '--base-button-height' })).toBeVisible()

    await expect.element(page.getByRole('navigation', { name: 'Components on this page' }).getByRole('button', { name: 'BaseKbd' })).toBeVisible()
  })

  it('narrows every group to the names a filter finds, opening the CSS variables it finds', async () => {
    await mountInApp(() => h(ApiReference, { names: ['BaseButton', 'BaseKbd'] }))
    await page.getByRole('searchbox', { name: 'Filter by name' }).fill('icon')
    const button = page.getByRole('region', { name: 'BaseButton' })
    await expect.element(button.getByRole('rowheader', { name: 'trailingIcon' })).toBeVisible()
    await expect.element(button.getByRole('rowheader', { name: 'label' })).not.toBeInTheDocument()
    await expect.element(button.getByRole('rowheader', { name: '--base-button-icon-size' })).toBeVisible()
    await expect.element(page.getByRole('region', { name: 'BaseKbd' })).not.toBeInTheDocument()

    await page.getByRole('searchbox', { name: 'Filter by name' }).fill('nothing like it')
    await expect.element(page.getByText('Nothing here is named “nothing like it”.')).toBeVisible()
  })
})
