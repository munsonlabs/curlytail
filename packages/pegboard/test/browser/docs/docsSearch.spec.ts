import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsSearch } from '@/index'
import { mountInApp, stubRouter } from '../mount'

const ITEMS = [
  { title: 'With npm', to: '/guide/installing#with-npm', section: 'Guide', page: 'Installing' },
  { title: 'Installing', to: '/guide/installing', section: 'Guide', description: 'From nothing to a first card.' },
  { title: 'Kits', to: '/core/kits', section: 'Core' },
]

describe('DocsSearch', () => {
  it('opens the command palette with ⌘K, its sections’ pages listed before anything’s typed', async () => {
    await mountInApp(() => h(DocsSearch, { items: ITEMS }))
    await expect.element(page.getByRole('button', { name: 'Search the docs' })).toBeVisible()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    const palette = page.getByRole('dialog')
    await expect.element(palette).toBeVisible()
    const options = () => [...palette.element().querySelectorAll('[role="option"]')].map((option) => option.textContent!.trim())
    expect(options()[0]).toContain('Installing')
    expect(options()[1]).toContain('With npm')
    expect(options()[2]).toContain('Kits')
  })

  it('finds a heading by its words, with its page’s title after it, and goes to it through the router', async () => {
    const push = vi.fn()
    await mountInApp(() => h(DocsSearch, { items: ITEMS }), [stubRouter(push)])
    await page.getByRole('button', { name: 'Search the docs' }).click()
    await userEvent.keyboard('npm')
    const found = page.getByRole('option', { name: /With npm.*Installing/ })
    await expect.element(found).toBeVisible()
    await found.click()
    await expect.poll(() => push.mock.calls[0]).toEqual(['/guide/installing#with-npm'])
  })
})
