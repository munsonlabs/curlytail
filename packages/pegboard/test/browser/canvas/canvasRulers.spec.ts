import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import CanvasRulers from '@/components/canvas/CanvasRulers/CanvasRulers.vue'
import { mountInApp } from '../mount'
import type { Guide } from '@/types/canvas'

interface Point {
  x: number
  y: number
}

/** Rulers over a 400 × 300 frame at the page's top-left, the canvas's 0,0 at 20,20 and drawn twice its size. */
async function mountRulers(start: Guide[] = []) {
  const guides = ref(start)
  await mountInApp(() =>
    h('div', { style: 'position: fixed; top: 0; left: 0; width: 400px; height: 300px' }, [
      h(CanvasRulers, { guides: guides.value, 'onUpdate:guides': (next: Guide[]) => (guides.value = next), scale: 2, origin: { x: 20, y: 20 } }),
    ]),
  )
  return guides
}

function drag(element: Element, from: Point, to: Point) {
  const at = ({ x, y }: Point) => ({ bubbles: true, button: 0, clientX: x, clientY: y, pointerId: 1, isPrimary: true })
  element.dispatchEvent(new PointerEvent('pointerdown', at(from)))
  window.dispatchEvent(new PointerEvent('pointermove', at({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 })))
  window.dispatchEvent(new PointerEvent('pointermove', at(to)))
  window.dispatchEvent(new PointerEvent('pointerup', at(to)))
}

describe('CanvasRulers', () => {
  it('labels the ticks in the canvas’s units, from where its 0 is', async () => {
    await mountRulers()
    await expect.element(page.getByRole('button', { name: 'Ruler across the top: drag down for a guide' })).toBeVisible()
    const labels = () =>
      [...document.querySelectorAll('.canvas-rulers-ruler[data-side="top"] .canvas-rulers-label')].map((label) => label.textContent)
    await expect.poll(() => labels().slice(0, 3)).toEqual(['0', '50', '100'])
  })

  it('makes a guide dragged out of a ruler, at the canvas’s position', async () => {
    const guides = await mountRulers()
    await expect.element(page.getByRole('button', { name: 'Ruler across the top: drag down for a guide' })).toBeVisible()
    drag(document.querySelector('.canvas-rulers-ruler[data-side="top"]')!, { x: 100, y: 10 }, { x: 100, y: 120 })
    await expect.poll(() => guides.value).toEqual([{ axis: 'y', at: 50 }])
    drag(document.querySelector('.canvas-rulers-ruler[data-side="left"]')!, { x: 10, y: 100 }, { x: 60, y: 100 })
    await expect
      .poll(() => guides.value)
      .toEqual([
        { axis: 'y', at: 50 },
        { axis: 'x', at: 20 },
      ])
  })

  it('moves a guide dragged, and takes it away when it’s dragged back onto its ruler', async () => {
    const guides = await mountRulers([{ axis: 'y', at: 50 }])
    const guide = page.getByRole('separator', { name: 'Guide at y 50' })
    await expect.element(guide).toBeInTheDocument()
    drag(guide.element(), { x: 200, y: 120 }, { x: 200, y: 160 })
    await expect.poll(() => guides.value).toEqual([{ axis: 'y', at: 70 }])
    drag(page.getByRole('separator', { name: 'Guide at y 70' }).element(), { x: 200, y: 160 }, { x: 200, y: 8 })
    await expect.poll(() => guides.value).toEqual([])
  })

  it('moves a guide with the arrows and takes it away with Delete', async () => {
    const guides = await mountRulers([{ axis: 'x', at: 30 }])
    const guide = page.getByRole('separator', { name: 'Guide at x 30' })
    await expect.element(guide).toBeInTheDocument()
    guide.element().focus()
    await userEvent.keyboard('{ArrowRight}{Shift>}{ArrowRight}{/Shift}')
    expect(guides.value).toEqual([{ axis: 'x', at: 41 }])
    await userEvent.keyboard('{Delete}')
    expect(guides.value).toEqual([])
  })
})
