import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { MarkTrail, PromptStarters } from '@/index'
import { mountInApp } from '../mount'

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
})
