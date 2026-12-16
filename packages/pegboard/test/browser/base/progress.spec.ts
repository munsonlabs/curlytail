import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, nextTick, ref } from 'vue'
import BaseProgress from '@/components/base/BaseProgress/BaseProgress.vue'
import BaseSpinner from '@/components/base/BaseSpinner/BaseSpinner.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

describe('BaseProgress', () => {
  it('fills as far as its value, and follows it', async () => {
    const value = ref(25)
    await mountInApp(() => h('div', { style: 'width: 400px' }, [h(BaseProgress, { value: value.value, label: 'Uploading' })]))
    const bar = page.getByRole('progressbar', { name: 'Uploading' })
    await expect.element(bar).toHaveAttribute('aria-valuenow', '25')
    const fill = bar.element().firstElementChild!
    const filledWidth = () => fill.getBoundingClientRect().right - bar.element().getBoundingClientRect().left
    await cameToRest(fill)
    expect(filledWidth()).toBeCloseTo(100, -1)
    value.value = 75
    await nextTick()
    await cameToRest(fill)
    expect(filledWidth()).toBeCloseTo(300, -1)
  })

  it('slides while its end isn’t known', async () => {
    await mountInApp(() => h(BaseProgress, { value: null, label: 'Publishing' }))
    const fill = page.getByRole('progressbar', { name: 'Publishing' }).element().firstElementChild!
    await expect.poll(() => getComputedStyle(fill).animationName).toMatch(/^base-progress-slide/)
  })

  it('takes a class for each of its parts, and its thickness from around it', async () => {
    await mountInApp(() =>
      h('div', { style: '--base-progress-height: 3px' }, h(BaseProgress, { value: 50, label: 'Uploading', ui: { indicator: 'upload-fill' } })),
    )
    await expect.element(page.getByRole('progressbar', { name: 'Uploading' })).toBeInTheDocument()
    expect(document.querySelector('.upload-fill')!.getBoundingClientRect().height).toBe(3)
  })
})

describe('BaseSpinner', () => {
  it('turns, and says what it’s waiting on', async () => {
    await mountInApp(() => h(BaseSpinner, { label: 'Saving' }))
    await expect.element(page.getByRole('status')).toHaveTextContent('Saving')
    expect(getComputedStyle(document.querySelector('.base-spinner-ring')!).animationName).toMatch(/^base-spinner-turn/)
  })

  it('takes a class for each of its parts, and its size from around it', async () => {
    await mountInApp(() => h('div', { style: '--base-spinner-size: 10px' }, h(BaseSpinner, { ui: { ring: 'saving-ring' } })))
    await expect.element(page.getByRole('status')).toBeInTheDocument()
    expect(document.querySelector('.saving-ring')!.getBoundingClientRect().width).toBe(10)
  })
})
