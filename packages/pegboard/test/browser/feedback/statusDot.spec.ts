import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { StatusDot } from '@/index'
import { mountInApp } from '../mount'

describe('StatusDot', () => {
  it('is hidden from a screen reader beside its words, and says its label alone', async () => {
    await mountInApp(() => [h(StatusDot, { color: 'success', ui: { root: 'quiet' } }), h(StatusDot, { color: 'error', label: 'Failed' })])
    await expect.element(page.getByRole('img', { name: 'Failed' })).toBeInTheDocument()
    const quiet = document.querySelector('.quiet')!
    expect(quiet.getAttribute('aria-hidden')).toBe('true')
    expect(quiet.getAttribute('role')).toBeNull()
  })

  it('is its colour’s token, the strong hairline when neutral, with a halo or a pulse when asked', async () => {
    await mountInApp(() => [
      h(StatusDot, { ui: { root: 'off' } }),
      h(StatusDot, { color: 'success', halo: true, ui: { root: 'live' } }),
      h(StatusDot, { color: 'primary', pulse: true, ui: { root: 'now' } }),
    ])
    await expect.poll(() => document.querySelector('.live')).not.toBeNull()
    const off = document.querySelector('.off')!
    const live = document.querySelector('.live')!
    const now = document.querySelector('.now')!
    expect(off.getAttribute('data-color')).toBe('neutral')
    expect(getComputedStyle(off).boxShadow).toBe('none')
    expect(getComputedStyle(live).width).toBe('6px')
    expect(getComputedStyle(live).backgroundColor).not.toBe(getComputedStyle(off).backgroundColor)
    expect(getComputedStyle(live).boxShadow).toContain('3px')
    expect(getComputedStyle(now).animationName).not.toBe('none')
  })

  it('draws its words after it on the same line, the dot hidden as they say it', async () => {
    await mountInApp(() => h(StatusDot, { color: 'success', halo: true, ui: { labelled: 'live' } }, () => 'r14'))
    await expect.element(page.getByText('r14')).toBeVisible()
    const live = document.querySelector('.live')!
    const dot = live.querySelector('.status-dot')!
    expect([dot.getAttribute('aria-hidden'), dot.getAttribute('data-color')]).toEqual(['true', 'success'])
    expect(getComputedStyle(live).display).toBe('inline-flex')
    expect(getComputedStyle(live).columnGap).toBe('6px')
  })
})
