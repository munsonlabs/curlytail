import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'
import SelectionFrame from '@/components/canvas/SelectionFrame/SelectionFrame.vue'
import { mountInApp } from '../mount'

function frameBox() {
  const { top, left, width, height } = document.querySelector('.selection-frame')!.getBoundingClientRect()
  return [top, left, width, height].map(Math.round)
}

describe('SelectionFrame', () => {
  it('draws round what’s selected, with its name and its size in the canvas’s pixels, and follows it as it moves', async () => {
    const top = ref(40)
    await mountInApp(() => [
      h('div', { 'data-picked': '', style: `position: fixed; top: ${top.value}px; left: 60px; width: 200px; height: 100px` }),
      h(SelectionFrame, { elements: () => [...document.querySelectorAll('[data-picked]')], label: 'Image', scale: 2 }),
    ])
    await expect.element(page.getByText('Image')).toBeVisible()
    await expect.element(page.getByText('100 × 50')).toBeVisible()
    expect(frameBox()).toEqual([40, 60, 200, 100])

    top.value = 140
    await expect.poll(frameBox).toEqual([140, 60, 200, 100])
  })

  it('draws round what’s selected in a contained app away from the page’s corner', async () => {
    const panel = Object.assign(document.createElement('div'), { style: 'margin: 3rem 0 0 5rem; height: 15rem' })
    document.body.append(panel)
    await render(
      {
        render: () =>
          h(BaseApp, { contained: true }, () => [
            h('div', { 'data-picked': '', style: 'margin: 20px 0 0 30px; width: 80px; height: 40px' }),
            h(SelectionFrame, { elements: () => [...document.querySelectorAll('[data-picked]')], label: 'Image' }),
          ]),
      },
      { container: panel },
    )
    await expect.element(page.getByText('Image')).toBeVisible()
    const { top, left } = document.querySelector('[data-picked]')!.getBoundingClientRect()
    expect(frameBox()).toEqual([top, left, 80, 40].map(Math.round))
    panel.remove()
  })

  it('draws nothing while hidden', async () => {
    await mountInApp(() => [
      h('div', { 'data-picked': '', style: 'position: fixed; top: 0; left: 0; width: 50px; height: 50px' }),
      h(SelectionFrame, { elements: () => [...document.querySelectorAll('[data-picked]')], label: 'Image', hidden: true }),
    ])
    await expect.element(page.getByText('Image')).not.toBeInTheDocument()
  })

  it('takes itself away as it’s hidden, and follows again as it’s shown', async () => {
    const hidden = ref(false)
    const left = ref(10)
    await mountInApp(() => [
      h('div', { 'data-picked': '', style: `position: fixed; top: 20px; left: ${left.value}px; width: 50px; height: 50px` }),
      h(SelectionFrame, { elements: () => [...document.querySelectorAll('[data-picked]')], label: 'Image', hidden: hidden.value }),
    ])
    await expect.element(page.getByText('Image')).toBeVisible()
    hidden.value = true
    await expect.element(page.getByText('Image')).not.toBeInTheDocument()
    hidden.value = false
    left.value = 90
    await expect.poll(frameBox).toEqual([20, 90, 50, 50])
  })

  it('glides from one selection to the next for a moment, then stops', async () => {
    const id = ref('first')
    await mountInApp(() => [
      h('div', { 'data-picked': '', style: 'position: fixed; top: 0; left: 0; width: 50px; height: 50px' }),
      h(SelectionFrame, { elements: () => [...document.querySelectorAll('[data-picked]')], id: id.value }),
    ])
    const moving = () => document.querySelector('.selection-frame')?.hasAttribute('data-moving')
    await expect.poll(() => document.querySelector('.selection-frame')).toBeTruthy()
    expect(moving()).toBe(false)
    id.value = 'second'
    await expect.poll(moving).toBe(true)
    await expect.poll(moving, { timeout: 1000 }).toBe(false)
  })
})
