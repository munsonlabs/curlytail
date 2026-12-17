import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { BaseButton, StatusRow } from '@/index'
import { mountInApp } from '../mount'

describe('StatusRow', () => {
  it('says what it is, where, what it has and why it failed, its actions at the end', async () => {
    await mountInApp(() =>
      h('ul', [
        h(
          StatusRow,
          { as: 'li', title: 'Production', badge: 'In use', detail: 'https://app.example.com/curlytail', note: 'News 5.20.0', color: 'success' },
          { actions: () => h(BaseButton, { label: 'Edit' }) },
        ),
        h(StatusRow, { as: 'li', title: 'Staging', error: 'It answered 404.', color: 'error' }),
      ]),
    )
    const rows = page.getByRole('listitem')
    for (const said of ['In use', 'https://app.example.com/curlytail', 'News 5.20.0'])
      await expect.element(rows.first().getByText(said)).toBeVisible()
    await expect.element(rows.first().getByRole('button', { name: 'Edit' })).toBeVisible()
    await expect.element(rows.nth(1).getByText('It answered 404.')).toBeVisible()
    expect(document.querySelectorAll('.status-dot[data-color="success"], .status-dot[data-color="error"]')).toHaveLength(2)
  })

  it('puts its actions under its words when the row is too narrow for both', async () => {
    await mountInApp(() =>
      h('div', { style: { width: '220px' } }, [
        h(StatusRow, { title: 'Production', detail: 'https://app.example.com/curlytail' }, { actions: () => h(BaseButton, { label: 'Edit' }) }),
      ]),
    )
    const button = page.getByRole('button', { name: 'Edit' })
    await expect.element(button).toBeVisible()
    const words = document.querySelector('[data-slot="body"]')!.getBoundingClientRect()
    expect(button.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(words.bottom)
  })
})
