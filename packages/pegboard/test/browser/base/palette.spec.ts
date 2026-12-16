import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseCommandPalette from '@/components/base/BaseCommandPalette/BaseCommandPalette.vue'
import { mountInApp } from '../mount'

describe('BaseCommandPalette', () => {
  const opened = vi.fn()
  const groups = [
    {
      id: 'pages',
      label: 'Pages',
      items: ['Home', 'News', 'Sport'].map((label) => ({ label, icon: 'i-lucide-house', onSelect: () => opened(label) })),
    },
    { id: 'commands', label: 'Commands', items: [{ label: 'Undo', kbds: ['meta', 'z'], onSelect: () => opened('Undo') }] },
  ]

  it('lists every command in its groups, and runs one picked with the keyboard', async () => {
    await mountInApp(() => h(BaseCommandPalette, { groups }))
    await expect.element(page.getByRole('option', { name: 'Home' })).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'Search' })).toHaveFocus()
    await page.getByRole('textbox', { name: 'Search' }).fill('spor')
    await expect.element(page.getByRole('option', { name: 'Sport' })).toBeVisible()
    await expect.element(page.getByRole('option', { name: 'Home' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(opened).toHaveBeenCalledWith('Sport')
  })

  it('has a search 48px tall, unless the custom property set around it says otherwise', async () => {
    await mountInApp(() => [
      h(BaseCommandPalette, { groups }),
      h('div', { style: '--base-palette-input-height: 2rem' }, h(BaseCommandPalette, { groups })),
    ])
    await expect.element(page.getByRole('textbox', { name: 'Search' }).first()).toBeVisible()
    const heights = page
      .getByRole('textbox', { name: 'Search' })
      .elements()
      .map((search) => getComputedStyle(search).height)
    expect(heights).toEqual(['48px', '32px'])
  })

  it('dots a command’s chip on its icon’s corner, or in its place without one', async () => {
    const items = [
      { label: 'News', icon: 'i-lucide-house', chip: { color: 'warning' as const } },
      { label: 'Sport', chip: {} },
    ]
    await mountInApp(() => h(BaseCommandPalette, { groups: [{ id: 'pages', items }] }))
    const chipOf = (name: string) => page.getByRole('option', { name }).element().querySelector<HTMLElement>('[data-slot="itemLeadingChip"]')!
    await expect.element(page.getByRole('option', { name: 'News' })).toBeVisible()
    const news = page.getByRole('option', { name: 'News' }).element()
    const icon = news.querySelector('[data-slot="itemLeadingIcon"]')!.getBoundingClientRect()
    const dot = chipOf('News').getBoundingClientRect()
    expect(getComputedStyle(chipOf('News')).position).toBe('absolute')
    expect(dot.right).toBeGreaterThan(icon.right - dot.width)
    expect(dot.top).toBeLessThan(icon.top + dot.height)
    expect(chipOf('News').dataset.color).toBe('warning')
    expect(getComputedStyle(chipOf('Sport')).position).toBe('static')
    expect(chipOf('Sport').dataset.color).toBe('primary')
  })

  it('says so when nothing matches', async () => {
    await mountInApp(() => h(BaseCommandPalette, { groups }))
    await page.getByRole('textbox', { name: 'Search' }).fill('zzzz')
    await expect.element(page.getByText('No matching data')).toBeVisible()
  })

  it('marks the command in use, puts its own words after each, and has a footer under them', async () => {
    const items = [
      { label: 'Hero', suffix: 'used by 3', active: true },
      { label: 'Card', suffix: 'unused' },
    ]
    await mountInApp(() =>
      h(
        BaseCommandPalette,
        { groups: [{ id: 'widgets', label: 'Widgets', items }], ui: { item: 'widget-row' } },
        {
          'item-trailing': ({ item }: { item: { suffix?: string } }) => h('span', { class: 'widget-use' }, item.suffix),
          footer: () => h('button', 'New widget'),
        },
      ),
    )
    const hero = page.getByRole('option', { name: /Hero/ })
    await expect.element(hero).toHaveAttribute('data-active')
    await expect.element(hero).toHaveClass('widget-row')
    expect(hero.element().querySelector('.widget-use')!.textContent).toBe('used by 3')
    await expect.element(page.getByRole('button', { name: 'New widget' })).toBeVisible()
  })
})
