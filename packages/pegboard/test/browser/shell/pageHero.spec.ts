import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { PageHero } from '@/index'
import { mountInApp } from '../mount'

const mark = () => h('svg', { viewBox: '0 0 10 10' }, h('circle', { cx: 5, cy: 5, r: 5 }))
const pills = () => h('div', { class: 'pills', style: 'height: 1.5rem' })

describe('PageHero', () => {
  it('names the page in a large heading, a line under it, its mark over it popping in and its words rising after', async () => {
    await mountInApp(() => h(PageHero, { title: 'Morning', description: 'Pick up where you left off.' }, { mark }))
    const title = page.getByRole('heading', { level: 1, name: 'Morning' })
    await expect.element(title).toBeVisible()
    await expect.element(page.getByText('Pick up where you left off.')).toBeVisible()
    expect(getComputedStyle(title.element()).fontSize).toBe('40px')
    expect(document.querySelector('.page-hero-mark')!.getAttribute('data-motion')).toBe('pop')
    expect(title.element().getAttribute('data-motion')).toBe('rise')
    expect(getComputedStyle(document.querySelector('.page-hero-mark svg')!).width).toBe('48px')
  })

  it('keeps its words still when asked, its title gliding by the name it’s given', async () => {
    await mountInApp(() => h(PageHero, { title: 'Harbour Times', still: true, glide: 'project-harbour' }))
    const title = page.getByRole('heading', { name: 'Harbour Times' }).element() as HTMLElement
    expect(title.hasAttribute('data-motion')).toBe(false)
    expect(title.style.viewTransitionName).toBe('project-harbour')
    expect(document.querySelector('.page-hero-mark')).toBeNull()
  })

  it('stands in while the page loads at the height it has when it arrives, its mark a skeleton', async () => {
    await mountInApp(() => [
      h(PageHero, { title: 'Harbour Times', loading: true, ui: { root: 'waiting' } }, { below: pills }),
      h(PageHero, { title: 'Harbour Times', still: true, ui: { root: 'arrived' } }, { mark, below: pills }),
    ])
    await expect.poll(() => document.querySelector('.arrived svg')?.getBoundingClientRect().height).toBe(48)
    const waiting = document.querySelector('.waiting')!
    expect(waiting.getAttribute('aria-busy')).toBe('true')
    expect(waiting.querySelector('.page-hero-mark.base-skeleton')).not.toBeNull()
    expect(waiting.getBoundingClientRect().height).toBe(document.querySelector('.arrived')!.getBoundingClientRect().height)
  })

  it('stands in for a page with no mark at the height it has when it arrives, markless', async () => {
    await mountInApp(() => [
      h(PageHero, { title: 'Harbour Times', loading: true, markless: true, ui: { root: 'waiting' } }, { below: pills }),
      h(PageHero, { title: 'Harbour Times', still: true, ui: { root: 'arrived' } }, { below: pills }),
    ])
    await expect.element(page.getByRole('heading', { name: 'Harbour Times' }).first()).toBeVisible()
    const waiting = document.querySelector('.waiting')!
    expect(waiting.querySelector('.page-hero-mark')).toBeNull()
    expect(waiting.getBoundingClientRect().height).toBe(document.querySelector('.arrived')!.getBoundingClientRect().height)
  })

  it('takes no room below when what’s there draws nothing', async () => {
    await mountInApp(() => [
      h(PageHero, { title: 'Empty', ui: { root: 'empty' } }, { below: () => null }),
      h(PageHero, { title: 'Empty', ui: { root: 'none' } }),
    ])
    await expect.element(page.getByRole('heading', { name: 'Empty' }).first()).toBeVisible()
    expect(document.querySelector('.empty')!.getBoundingClientRect().height).toBe(document.querySelector('.none')!.getBoundingClientRect().height)
  })
})
