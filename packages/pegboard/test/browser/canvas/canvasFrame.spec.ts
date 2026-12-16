import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { CanvasFrame } from '@/index'
import { mountInApp } from '../mount'

const zoomedTo = (scale: number) =>
  h('div', { 'data-zoom': scale, style: { zoom: scale, '--canvas-scale': scale } }, [
    h(CanvasFrame, { label: `At ${scale}`, width: 200, focused: false }, () => 'Drawn'),
  ])
const tagOf = (scale: number) => document.querySelector<HTMLElement>(`[data-zoom="${scale}"] .canvas-frame-tag`)!
const paperOf = (scale: number) => document.querySelector<HTMLElement>(`[data-zoom="${scale}"] .canvas-frame-paper`)!
const onScreen = (element: HTMLElement) => {
  const { height } = element.getBoundingClientRect()
  return { height: Math.round(height), font: getComputedStyle(element).fontSize }
}

describe('CanvasFrame', () => {
  it('keeps its tag the same size on screen at any zoom of the canvas, right above its paper', async () => {
    await mountInApp(() => h('div', [zoomedTo(0.5), zoomedTo(2)]))
    await expect.element(page.getByText('At 2')).toBeVisible()
    expect(onScreen(tagOf(2))).toEqual(onScreen(tagOf(0.5)))
    expect(paperOf(2).getBoundingClientRect().width).toBeCloseTo(paperOf(0.5).getBoundingClientRect().width * 4, 0)
    for (const scale of [0.5, 2]) {
      const gap = paperOf(scale).getBoundingClientRect().top - tagOf(scale).getBoundingClientRect().bottom
      expect(gap).toBeCloseTo(8 * scale, 0)
    }
  })

  it('takes a click on a quieter frame’s label at any zoom', async () => {
    let focused = 0
    await mountInApp(() =>
      h('div', { style: { zoom: 3, '--canvas-scale': 3 } }, [
        h(CanvasFrame, { label: 'Quieter', focused: false, onFocus: () => focused++ }, () => 'Drawn'),
      ]),
    )
    await page.getByRole('button', { name: 'Quieter' }).click()
    expect(focused).toBe(1)
  })
})
