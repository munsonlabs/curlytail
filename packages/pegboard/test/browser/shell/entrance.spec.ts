import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import Entrance from '@/components/shell/Entrance/Entrance.vue'
import { mountInApp } from '../mount'

const animationOf = (element: Element) => {
  const { animationName, animationDuration, animationDelay } = getComputedStyle(element)
  return { animationName, animationDuration, animationDelay }
}

describe('Entrance', () => {
  it('pops a mark in, then rises its words in after it, each as the element it’s told to be', async () => {
    await mountInApp(() => [
      h(Entrance, { motion: 'pop', ui: { root: 'mark' } }, () => 'Mark'),
      h(Entrance, { as: 'h1' }, () => 'Morning'),
      h(Entrance, { as: 'p', delay: 300 }, () => 'Pick up where you left off.'),
    ])
    await expect.element(page.getByRole('heading', { level: 1, name: 'Morning' })).toBeVisible()
    expect(animationOf(document.querySelector('.mark')!)).toMatchObject({ animationDuration: '0.6s', animationDelay: '0s' })
    expect(animationOf(page.getByRole('heading').element())).toMatchObject({ animationDuration: '0.5s', animationDelay: '0.2s' })
    expect(animationOf(page.getByText('Pick up where you left off.').element())).toMatchObject({ animationDelay: '0.3s' })
    expect(animationOf(document.querySelector('.mark')!).animationName).not.toBe(animationOf(page.getByRole('heading').element()).animationName)
  })
})
