import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import StatusCard from '@/components/feedback/StatusCard/StatusCard.vue'
import { sizesOf, WIDTHS } from '../boxes'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

describe('StatusCard', () => {
  it('says its step by a dot, how it is in a big line, a line more, and what to do next at its foot', async () => {
    await mountInApp(() =>
      h(
        StatusCard,
        { name: 'Live', title: 'Readers see it', detail: 'Release 2', color: 'success', halo: true },
        { aside: () => h('a', { href: '#feed' }, 'See it'), actions: () => h('button', 'Releases') },
      ),
    )
    await expect.element(page.getByText('Readers see it')).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'See it' })).toBeVisible()
    const title = document.querySelector('.status-card-title')!
    const detail = document.querySelector('.status-card-detail')!
    expect(parseFloat(getComputedStyle(title).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(detail).fontSize))
    expect(document.querySelector('.status-dot[data-halo]')).not.toBeNull()
    const card = document.querySelector('.status-card')!.getBoundingClientRect()
    const actions = page.getByRole('button', { name: 'Releases' }).element().getBoundingClientRect()
    expect(Math.round(card.right - actions.right)).toBeLessThan(24)
  })

  it('is tinted its colour, a grey unless told', async () => {
    await mountInApp(() => [
      h(StatusCard, { name: 'Drafts', title: 'Up to date', ui: { root: 'quiet' } }),
      h(StatusCard, { name: 'Live', title: 'Readers see it', color: 'success', ui: { root: 'live' } }),
    ])
    const background = (selector: string) => getComputedStyle(document.querySelector(selector)!).backgroundColor
    expect(background('.quiet')).not.toBe(background('.live'))
  })
})

describe('StatusCard, standing in while it loads', () => {
  const drawn = (detail: string) =>
    h(
      StatusCard,
      { name: 'Preview', title: 'Being tried', detail, color: 'primary' },
      { actions: () => h(BaseButton, { label: 'Releases', size: 'sm', color: 'neutral', variant: 'soft' }) },
    )

  it.each(WIDTHS)('is the box it will be, in a row of steps or alone, %s', async (_, width) => {
    await page.viewport(width, 900)
    const row = (cards: ReturnType<typeof h>[]) =>
      h('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem' }, cards)
    await mountInApp(() => [
      h('div', { class: 'loading' }, [row([1, 2, 3].map(() => h(StatusCard, { loading: true }))), h(StatusCard, { loading: true })]),
      h('div', { class: 'drawn' }, [
        row([drawn('Release 2'), drawn('Publish, and the release is here to try before it’s live.'), drawn('Release 3, 24 Nov, 18:42')]),
        drawn('Release 2'),
      ]),
    ])
    await expect.element(page.getByText('Being tried').first()).toBeVisible()
    expect(sizesOf('.loading .status-card')).toHaveLength(4)
    expect(sizesOf('.loading .status-card')).toEqual(sizesOf('.drawn .status-card'))
  })

  it('is busy, a skeleton on its name, line, detail and button', async () => {
    await mountInApp(() => h(StatusCard, { loading: true }))
    const card = document.querySelector('.status-card')!
    expect(card.getAttribute('aria-busy')).toBe('true')
    expect(card.querySelectorAll('.base-skeleton')).toHaveLength(4)
    expect(card.textContent).toBe('')
  })
})
