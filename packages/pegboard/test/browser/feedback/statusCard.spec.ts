import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import StatusCard from '@/components/feedback/StatusCard/StatusCard.vue'
import { mountInApp } from '../mount'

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
