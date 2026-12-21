import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { MarkTrail, PromptStarters } from '@/index'
import { sizesOf, WIDTHS } from '../boxes'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const Mark = () => h('svg', { viewBox: '0 0 10 10', class: 'mark' }, h('circle', { cx: 5, cy: 5, r: 5 }))

describe('PromptStarters', () => {
  it('lists what to start from, each a button with its title and line, picked whole', async () => {
    const pick = vi.fn()
    const items = [
      { id: 'scores', title: 'Live scores', description: 'A card for live scores', icon: 'i-lucide-trophy', color: '#2f9e44' },
      { id: 'site', title: 'Build from example.com', site: 'https://example.com' },
    ]
    await mountInApp(() => h(PromptStarters, { items, onPick: pick }))
    const group = page.getByRole('group', { name: 'Things to start from' })
    await group.getByRole('button', { name: /Live scores/ }).click()
    expect(pick).toHaveBeenCalledWith(items[0])
    await expect.element(group.getByText('A card for live scores')).toBeVisible()
    await expect.element(group.getByRole('button', { name: 'Build from example.com' })).toBeVisible()
  })
})

describe('PromptStarters, standing in while they load', () => {
  const STARTERS = [
    { id: 'scores', title: 'Live scores', description: 'A card for live football scores', icon: 'i-lucide-trophy' },
    { id: 'podcast', title: 'A podcast', description: 'A card for the newest episode, with a play button', icon: 'i-lucide-mic' },
    { id: 'newest', title: 'The newest', description: 'A list of the five newest, each with its image', icon: 'i-lucide-list' },
    { id: 'quote', title: 'A quote', description: 'A pull quote, large, with who said it under it', icon: 'i-lucide-quote' },
  ]

  it.each(WIDTHS)('is a row of starters each the box it will be, three across or four, %s', async (_, width) => {
    await page.viewport(width, 900)
    await mountInApp(() =>
      [3, 4].flatMap((columns) => [
        h('div', { class: 'loading', style: 'max-width: 40rem' }, h(PromptStarters, { loading: true, columns })),
        h('div', { class: 'drawn', style: 'max-width: 40rem' }, h(PromptStarters, { items: STARTERS.slice(0, columns), columns })),
      ]),
    )
    await expect.element(page.getByRole('button', { name: /^A quote/ })).toBeVisible()
    expect(sizesOf('.loading [data-slot="item"]')).toHaveLength(7)
    expect(sizesOf('.loading [data-slot="item"]')).toEqual(sizesOf('.drawn [data-slot="item"]'))
    expect(sizesOf('.loading > .prompt-starters')).toEqual(sizesOf('.drawn > .prompt-starters'))
  })

  it('is busy, with nothing to pick', async () => {
    await mountInApp(() => h(PromptStarters, { loading: true }))
    expect(page.getByRole('group', { name: 'Things to start from' }).element().getAttribute('aria-busy')).toBe('true')
    expect(page.getByRole('button').query()).toBeNull()
  })
})

describe('MarkTrail', () => {
  it('scatters the mark faintly behind what it’s in, hidden from a screen reader, pressing in while it walks', async () => {
    await mountInApp(() =>
      h(
        'div',
        { style: { position: 'relative', isolation: 'isolate', width: '640px', height: '200px' } },
        h(MarkTrail, { mark: Mark, walking: true }),
      ),
    )
    await expect.poll(() => document.querySelectorAll('.mark')).toHaveLength(6)
    const trail = document.querySelector('.mark-trail')!
    expect([trail.getAttribute('aria-hidden'), getComputedStyle(trail).zIndex, getComputedStyle(trail).pointerEvents]).toEqual(['true', '-1', 'none'])
    expect(trail.hasAttribute('data-walking')).toBe(true)
  })

  it('walks round whatever it’s behind, each print at its share of the trail’s width and height', async () => {
    const boxed = (width: number, height: number) =>
      h('div', { class: `boxed-${width}`, style: { position: 'relative', isolation: 'isolate', width: `${width}px`, height: `${height}px` } }, [
        h(MarkTrail, { mark: Mark, steps: [{ x: 0.5, y: 0.25, size: 40, turn: 0 }] }),
      ])
    await mountInApp(() => [boxed(640, 304), boxed(320, 104)])
    await expect.poll(() => document.querySelectorAll('.mark')).toHaveLength(2)
    // Where its print is from the trail's corner, and how big: the trail reaches 3rem above and below what it's in, 7rem at its sides.
    const placed = (width: number) => {
      const print = document.querySelector(`.boxed-${width} .mark`)!.getBoundingClientRect()
      const trail = document.querySelector(`.boxed-${width} .mark-trail`)!.getBoundingClientRect()
      return [print.left - trail.left, print.top - trail.top, print.width]
    }
    expect(placed(640)).toEqual([432, 100, 40])
    expect(placed(320)).toEqual([272, 50, 40])
  })
})
