import { expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { ProseSteps } from '@/index'
import { mountInApp } from '../mount'

it('numbers each step’s heading in a circle on the line beside them', async () => {
  await mountInApp(() => h(ProseSteps, null, () => [h('h3', 'Install it'), h('p', 'With npm.'), h('h3', 'Import it'), h('p', 'Once.')]))
  const first = page.getByRole('heading', { name: 'Install it' })
  await expect.element(first).toBeVisible()
  const circle = getComputedStyle(first.element(), '::before')
  expect(circle.content).toContain('counter(prose-step)')
  expect(circle.borderRadius).toBe('50%')
  const line = document.querySelector('.prose-steps')!.getBoundingClientRect().left
  const circleLeft = first.element().getBoundingClientRect().left - 2.625 * 16
  expect(Math.abs(circleLeft + 14 - line)).toBeLessThan(2)
})
