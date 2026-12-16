import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { AiMark } from '@/index'
import { mountInApp } from '../mount'

describe('AiMark', () => {
  it('is a sparkle in white on the AI’s teal, in the dark too', async () => {
    await mountInApp(() => [h(AiMark, { ui: { root: 'light-mark' } }), h('div', { class: 'dark' }, h(AiMark, { ui: { root: 'dark-mark' } }))])
    await expect.poll(() => document.querySelector('.dark-mark')).not.toBeNull()
    for (const mark of [document.querySelector('.light-mark')!, document.querySelector('.dark-mark')!]) {
      expect(getComputedStyle(mark).color).toBe('rgb(255, 255, 255)')
      expect(getComputedStyle(mark).backgroundColor).toBe('rgb(7, 134, 107)')
      expect(mark.getBoundingClientRect().width).toBe(18)
    }
  })

  it('is hidden from a screen reader unless it’s labelled', async () => {
    await mountInApp(() => [h(AiMark, { ui: { root: 'quiet' } }), h(AiMark, { label: 'AI' })])
    await expect.element(page.getByRole('img', { name: 'AI' })).toBeInTheDocument()
    expect(document.querySelector('.quiet')!.getAttribute('aria-hidden')).toBe('true')
  })
})
