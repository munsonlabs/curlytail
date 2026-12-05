import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { SectionPill } from '@/index'
import { mountInApp } from '../mount'

describe('SectionPill', () => {
  it('is a heading with its count in a chip, a zero too, and none unless given', async () => {
    mountInApp(() => [
      h(SectionPill, { label: 'Libraries', count: 4 }),
      h(SectionPill, { label: 'Drafts', count: 0, as: 'h3' }),
      h(SectionPill, { label: 'Layouts' }),
    ])
    await expect.element(page.getByRole('heading', { name: 'Libraries 4', level: 2 })).toBeVisible()
    await expect.element(page.getByRole('heading', { name: 'Drafts 0', level: 3 })).toBeVisible()
    const layouts = page.getByRole('heading', { name: 'Layouts' }).element()
    expect(layouts.querySelector('[data-slot="count"]')).toBeNull()
    expect(layouts.hasAttribute('data-counted')).toBe(false)
  })

  it('puts its control at the row’s end, the pill’s height, on a 24px row', async () => {
    mountInApp(() => h('div', { style: 'width: 400px' }, h(SectionPill, { label: 'Libraries', count: 4 }, { control: () => h('button', 'Recent') })))
    const button = page.getByRole('button', { name: 'Recent' })
    await expect.element(button).toBeVisible()
    const root = document.querySelector('.section-pill')!
    const pill = root.querySelector('[data-slot="heading"]')!
    const control = root.querySelector('[data-slot="control"]')!
    expect(root.getBoundingClientRect().height).toBe(24)
    expect(pill.getBoundingClientRect().height).toBe(32)
    expect(control.getBoundingClientRect().height).toBe(32)
    expect(Math.round(control.getBoundingClientRect().right)).toBe(Math.round(root.getBoundingClientRect().right))
  })
})
