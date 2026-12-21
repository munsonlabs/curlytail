import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { CardGrid, CardGridSkeleton } from '@/index'
import { mountInApp } from '../mount'

const columnsOf = (selector: string) => getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(' ').length
const cards = (count: number) => Array.from({ length: count }, (_, at) => h('div', { style: 'height: 4rem' }, `Card ${at + 1}`))

describe('CardGrid', () => {
  afterEach(() => page.viewport(1280, 900))

  it('lays its cards out one across on a phone, two from 640px and its columns from 1024px', async () => {
    await mountInApp(() => h(CardGrid, { columns: 4, ui: { root: 'pages' } }, () => cards(5)))
    await page.viewport(1280, 900)
    await expect.poll(() => columnsOf('.pages')).toBe(4)
    await page.viewport(800, 900)
    await expect.poll(() => columnsOf('.pages')).toBe(2)
    await page.viewport(414, 900)
    await expect.poll(() => columnsOf('.pages')).toBe(1)
  })

  it('is three across by default, its cards 1.5rem apart', async () => {
    await mountInApp(() => h(CardGrid, { ui: { root: 'pages' } }, () => cards(3)))
    await page.viewport(1280, 900)
    await expect.poll(() => columnsOf('.pages')).toBe(3)
    expect(getComputedStyle(document.querySelector('.pages')!).columnGap).toBe('24px')
  })

  it('has its skeleton on the same grid, as many across', async () => {
    await mountInApp(() => [h(CardGrid, { columns: 4, ui: { root: 'pages' } }, () => cards(4)), h(CardGridSkeleton, { columns: 4, cards: 4 })])
    await page.viewport(1280, 900)
    await expect.poll(() => columnsOf('.card-grid-skeleton .card-grid')).toBe(4)
    const widthOf = (selector: string) => document.querySelector(selector)!.firstElementChild!.getBoundingClientRect().width
    expect(widthOf('.card-grid-skeleton .card-grid')).toBe(widthOf('.pages'))
  })
})
