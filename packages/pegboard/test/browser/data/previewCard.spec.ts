import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import AddCard from '@/components/data/AddCard/AddCard.vue'
import PreviewCard from '@/components/data/PreviewCard/PreviewCard.vue'
import { mountInApp } from '../mount'

describe('PreviewCard', () => {
  it('draws its preview small and centred, and opens from anywhere on it but its own buttons', async () => {
    const open = vi.fn()
    const act = vi.fn()
    await mountInApp(() =>
      h(
        'div',
        { style: 'width: 16rem' },
        h(
          PreviewCard,
          { title: 'Article card', description: 'article-card', onOpen: open },
          {
            default: () => h('p', { style: 'height: 200px' }, 'A widget'),
            status: () => 'Live',
            actions: () => h('button', { onClick: act }, 'Its versions'),
          },
        ),
      ),
    )
    const preview = document.querySelector('.preview-card-preview')!
    expect(preview.hasAttribute('inert')).toBe(true)
    expect(Math.round(preview.getBoundingClientRect().width)).toBe(180)
    await page.getByRole('button', { name: 'Its versions' }).click()
    expect(act).toHaveBeenCalledOnce()
    expect(open).not.toHaveBeenCalled()
    const card = document.querySelector('.preview-card')!.getBoundingClientRect()
    await userEvent.click(document.body, { position: { x: card.left + 20, y: card.top + 20 } })
    expect(open).toHaveBeenCalledOnce()
    await expect.element(page.getByText('Live')).toBeVisible()
  })

  it('is a link where it says where it opens, and draws its stage as it is when given one', async () => {
    await mountInApp(() => h(PreviewCard, { title: 'Harbour', to: '#harbour' }, { stage: () => h('p', 'Nothing yet') }))
    await expect.element(page.getByRole('link', { name: 'Harbour' })).toHaveAttribute('href', '#harbour')
    expect(document.querySelector('.preview-card-preview')).toBeNull()
    await expect.element(page.getByText('Nothing yet')).toBeVisible()
  })

  it('takes a click on its stage’s own button, not opening', async () => {
    const open = vi.fn()
    const make = vi.fn()
    await mountInApp(() => h(PreviewCard, { title: 'Quote', onOpen: open }, { stage: () => h('button', { onClick: make }, 'Make one') }))
    await page.getByRole('button', { name: 'Make one' }).click()
    expect(make).toHaveBeenCalledOnce()
    expect(open).not.toHaveBeenCalled()
  })

  it('lifts under the pointer, its preview growing', async () => {
    await mountInApp(() => h(PreviewCard, { title: 'Briefing', scale: 0.5 }, { default: () => h('p', 'A widget') }))
    await page.getByRole('button', { name: 'Briefing' }).hover()
    const card = document.querySelector('.preview-card')!
    await expect.poll(() => getComputedStyle(card).translate).toBe('0px -2px')
    await expect.poll(() => getComputedStyle(document.querySelector('.preview-card-preview')!).scale).toBe('0.53')
  })
})

describe('PreviewCard, plain', () => {
  it('opens nothing: its name plain words, and it doesn’t lift under the pointer', async () => {
    await mountInApp(() => h(PreviewCard, { title: 'Sparkline', plain: true }, { stage: () => h('p', 'A line of numbers') }))
    await expect.element(page.getByText('Sparkline')).toBeVisible()
    expect(page.getByRole('button', { name: 'Sparkline' }).elements()).toHaveLength(0)
    expect(page.getByRole('link', { name: 'Sparkline' }).elements()).toHaveLength(0)
    await page.getByText('Sparkline').hover()
    expect(getComputedStyle(document.querySelector('.preview-card')!).translate).toBe('none')
  })
})

describe('AddCard', () => {
  it('is a button saying what it makes, or a link to where it does', async () => {
    const make = vi.fn()
    await mountInApp(() => [
      h(AddCard, { label: 'New library', description: 'A set of widgets an app loads', onClick: make }),
      h(AddCard, { label: 'New layout', to: '#new' }),
    ])
    await page.getByRole('button', { name: 'New library A set of widgets an app loads' }).click()
    expect(make).toHaveBeenCalledOnce()
    await expect.element(page.getByRole('link', { name: 'New layout' })).toHaveAttribute('href', '#new')
  })
})
