import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import Card from '@/components/data/Card/Card.vue'
import DescriptionList from '@/components/data/DescriptionList/DescriptionList.vue'
import StatGrid from '@/components/data/StatTile/StatGrid.vue'
import StatTile from '@/components/data/StatTile/StatTile.vue'
import { mountInApp } from '../mount'

describe('Card', () => {
  it('draws its heading, actions, body and footer, and only what it’s given', async () => {
    await mountInApp(() => [
      h(Card, { title: 'Readers', description: 'This week' }, { default: () => 'Body', actions: () => h('button', 'More'), footer: () => 'Updated' }),
      h(Card, { ui: { root: 'bare' } }, { default: () => 'Alone' }),
    ])
    await expect.element(page.getByRole('heading', { name: 'Readers' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'More' })).toBeVisible()
    await expect.element(page.getByText('Updated')).toBeVisible()
    const bare = document.querySelector('.bare')!
    expect(bare.querySelector('[data-slot="header"]')).toBeNull()
    expect(bare.querySelector('[data-slot="footer"]')).toBeNull()
  })

  it('draws its icon in a tile before its words, in the colour it’s given, the field grey unless told', async () => {
    await mountInApp(() => [
      h(Card, { title: 'Branding', icon: 'i-lucide-sparkles', ui: { root: 'plain-tile' } }),
      h(Card, { title: 'AI', icon: 'i-lucide-sparkles', color: 'ai', ui: { root: 'ai-tile' } }),
      h(Card, { title: 'No icon', ui: { root: 'no-tile' } }),
    ])
    await expect.element(page.getByRole('heading', { name: 'AI' })).toBeVisible()
    const plain = document.querySelector('.plain-tile [data-slot="icon"]')!
    const ai = document.querySelector('.ai-tile [data-slot="icon"]')!
    expect(plain.getAttribute('data-color')).toBe('neutral')
    expect(ai.getAttribute('data-color')).toBe('ai')
    expect(plain.nextElementSibling?.getAttribute('data-slot')).toBe('wrapper')
    expect(getComputedStyle(plain).width).toBe('32px')
    expect(getComputedStyle(ai).color).not.toBe(getComputedStyle(plain).color)
    expect(document.querySelector('.no-tile [data-slot="icon"]')).toBeNull()
    expect(getComputedStyle(plain.parentElement!).paddingBottom).toBe('16px')
  })

  it('raised, is lifted by a shadow with no border; selected, has a blue edge', async () => {
    await mountInApp(() => [
      h(Card, { title: 'Raised', variant: 'raised', ui: { root: 'raised' } }),
      h(Card, { title: 'Picked', selected: true, ui: { root: 'picked' } }),
      h(Card, { title: 'Not picked', ui: { root: 'not-picked' } }),
    ])
    await expect.element(page.getByRole('heading', { name: 'Picked', exact: true })).toBeVisible()
    const raised = getComputedStyle(document.querySelector('.raised')!)
    expect(raised.borderTopWidth).toBe('0px')
    expect(raised.boxShadow).not.toBe('none')
    const picked = document.querySelector('.picked')!
    const notPicked = document.querySelector('.not-picked')!
    expect(picked.hasAttribute('data-selected')).toBe(true)
    expect(notPicked.hasAttribute('data-selected')).toBe(false)
    await expect.poll(() => getComputedStyle(picked).borderTopColor).not.toBe(getComputedStyle(notPicked).borderTopColor)
  })
})

describe('StatTile', () => {
  it('colours a change by whether it’s good, and says it as a sentence', async () => {
    await mountInApp(() => [
      h(StatTile, { label: 'Readers', value: '12,480', change: { value: '12%', direction: 'up' } }),
      h(StatTile, { label: 'Hosting', value: '£1,840', change: { value: '£80', direction: 'up', good: 'down' } }),
      h(StatTile, { label: 'Stories', value: '86', change: { value: '0%', direction: 'flat' } }),
    ])
    const [readers, hosting, stories] = [...document.querySelectorAll('[data-slot="change"]')]
    expect(readers.getAttribute('data-tone')).toBe('success')
    expect(hosting.getAttribute('data-tone')).toBe('error')
    expect(stories.getAttribute('data-tone')).toBe('neutral')
    await expect.element(page.getByText('Up 12%, better')).toBeInTheDocument()
    await expect.element(page.getByText('Up £80, worse')).toBeInTheDocument()
    await expect.element(page.getByText('Unchanged at 0%')).toBeInTheDocument()
  })
})

describe('StatTile and StatGrid', () => {
  it('shows a change as a soft badge unless told otherwise, and its chart beside the number when told', async () => {
    await mountInApp(() => [
      h(StatTile, { label: 'Readers', value: '12', change: { value: '12%', direction: 'up' }, chart: 'side' }, { chart: () => h('svg') }),
      h(StatTile, { label: 'Stories', value: '86', change: { value: '1', direction: 'up' }, changeStyle: 'text' }),
    ])
    const [readers, stories] = [...document.querySelectorAll('.stat-tile')]
    await expect.poll(() => readers.getAttribute('data-change-style')).toBe('badge')
    expect(readers.getAttribute('data-chart')).toBe('side')
    expect(getComputedStyle(readers).display).toBe('grid')
    expect(getComputedStyle(readers.querySelector('.stat-tile-change')!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(stories.getAttribute('data-change-style')).toBe('text')
    expect(stories.getAttribute('data-chart')).toBeNull()
  })

  it('joined, holds its tiles in one panel, plain, a hairline only between them however they wrap', async () => {
    await mountInApp(() =>
      h('div', { style: 'width: 400px' }, [
        h(StatGrid, { variant: 'joined', min: '10rem' }, () =>
          ['Readers', 'Subscribers', 'Stories', 'Hosting'].map((label) => h(StatTile, { label, value: '1' })),
        ),
      ]),
    )
    const grid = document.querySelector<HTMLElement>('.stat-grid')!
    await expect.poll(() => grid.getAttribute('data-variant')).toBe('joined')
    expect(grid.getAttribute('data-surface')).toBe('outline')
    const tiles = [...grid.querySelectorAll<HTMLElement>('.stat-tile')]
    expect(tiles.map((tile) => tile.getAttribute('data-variant'))).toEqual(['plain', 'plain', 'plain', 'plain'])
    // Two across: every tile draws a line before it and above it, and the grid cuts off those along its edges.
    const box = grid.getBoundingClientRect()
    const [first, second, third] = tiles.map((tile) => tile.getBoundingClientRect())
    expect(second.top).toBe(first.top)
    expect(third.left).toBe(first.left)
    expect(first.left).toBeGreaterThan(box.left)
    expect(first.top).toBeGreaterThan(box.top)
    expect(getComputedStyle(grid).overflow).toBe('hidden')
    expect(getComputedStyle(tiles[3]).boxShadow).toMatch(/-1px 0px 0px.*0px -1px 0px/)
  })
})

describe('DescriptionList', () => {
  it('pairs each label with its value, any value drawn by its slot', async () => {
    await mountInApp(() =>
      h(
        DescriptionList,
        {
          items: [
            { label: 'Owner', value: 'Newsroom' },
            { label: 'Status', value: 'Live' },
          ],
        },
        { value: ({ item }: { item: { label: string; value?: string } }) => (item.label === 'Status' ? h('strong', 'LIVE') : item.value) },
      ),
    )
    const terms = [...document.querySelectorAll('dt')].map((term) => term.textContent)
    const values = [...document.querySelectorAll('dd')].map((value) => value.textContent?.trim())
    expect(terms).toEqual(['Owner', 'Status'])
    expect(values).toEqual(['Newsroom', 'LIVE'])
  })
})
