import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useCanvasView } from '@/composables/useCanvasView'
import { mountInApp } from '../mount'

const Canvas = defineComponent({
  setup() {
    const canvas = ref<HTMLElement>()
    const content = ref<HTMLElement>()
    const scale = ref(1)
    useCanvasView(canvas, content, { scale: () => scale.value, zoom: (value) => (scale.value = value), fit: () => {} })
    return () =>
      h('div', { ref: canvas, 'data-testid': 'canvas', style: 'display: flex; width: 400px; height: 300px; overflow: auto' }, [
        h('div', { ref: content, style: { zoom: scale.value, width: '1200px', height: '900px', position: 'relative', margin: 'auto' } }, [
          h('span', { 'data-testid': 'mark', style: 'position: absolute; left: 600px; top: 450px; width: 10px; height: 10px' }),
        ]),
      ])
  },
})

describe('useCanvasView, in a browser', () => {
  it('zooms about the point under the pointer, which stays where it was', async () => {
    await mountInApp(() => h(Canvas))
    const canvas = page.getByTestId('canvas').element() as HTMLElement
    await nextTick()
    canvas.scrollTo({ left: 450, top: 330 })
    const mark = () => page.getByTestId('mark').element().getBoundingClientRect()
    const before = mark()
    canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, clientX: before.x, clientY: before.y, cancelable: true }))
    await expect.poll(() => Math.round(mark().width)).toBe(15)
    // Within a pixel: WebKit rounds what CSS zoom draws.
    await expect.poll(() => Math.max(Math.abs(mark().x - before.x), Math.abs(mark().y - before.y))).toBeLessThan(1.5)
    await userEvent.unhover(page.getByTestId('canvas'))
  })
})
