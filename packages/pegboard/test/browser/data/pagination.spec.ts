import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import Pagination from '@/components/data/Pagination/Pagination.vue'
import { mountInApp } from '../mount'

async function mountPagination(options: Record<string, unknown> = {}) {
  const current = ref(1)
  await mountInApp(() =>
    h(Pagination, {
      total: 95,
      page: current.value,
      'onUpdate:page': (next: number) => (current.value = next),
      ...options,
    }),
  )
  return current
}

describe('Pagination', () => {
  it('goes to a page clicked, marking it the current one', async () => {
    const current = await mountPagination()
    await expect.element(page.getByRole('navigation', { name: 'Pages' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('button', { name: 'Previous page' })).toBeDisabled()

    await page.getByRole('button', { name: 'Page 10' }).click()
    expect(current.value).toBe(10)
    await expect.element(page.getByRole('button', { name: 'Page 10' })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('steps with Previous and Next from the keyboard', async () => {
    const current = await mountPagination()
    const next = page.getByRole('button', { name: 'Next page' })
    next.element().focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(current.value).toBe(3)
    page.getByRole('button', { name: 'Previous page' }).element().focus()
    await userEvent.keyboard('{Enter}')
    expect(current.value).toBe(2)
  })

  it('folds the pages far from the current one into an ellipsis', async () => {
    await mountPagination({ page: 5 })
    for (const shown of [1, 4, 5, 6, 10]) await expect.element(page.getByRole('button', { name: `Page ${shown}`, exact: true })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Page 8' })).not.toBeInTheDocument()
  })

  it('says where it is in words, compact', async () => {
    const current = await mountPagination({ variant: 'compact' })
    await expect.element(page.getByText('Page 1 of 10')).toBeVisible()
    await page.getByRole('button', { name: 'Next page' }).click()
    expect(current.value).toBe(2)
    await expect.element(page.getByText('Page 2 of 10')).toBeVisible()
  })
})
