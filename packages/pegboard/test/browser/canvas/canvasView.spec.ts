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

  it('fits again as the room it leaves round the content changes, a panel opening over the canvas', async () => {
    const padding = ref({ x: 0, y: 0 })
    const fitted = ref(0)
    const Fitted = defineComponent({
      setup() {
        const canvas = ref<HTMLElement>()
        const content = ref<HTMLElement>()
        useCanvasView(canvas, content, { scale: () => 1, zoom: () => {}, fit: (value) => (fitted.value = value), padding, max: 3 })
        return () =>
          h('div', { ref: canvas, style: 'width: 400px; height: 400px; overflow: auto' }, [
            h('div', { ref: content, style: 'width: 200px; height: 100px' }),
          ])
      },
    })
    await mountInApp(() => h(Fitted))
    await expect.poll(() => fitted.value).toBe(2)
    padding.value = { x: 200, y: 0 }
    await expect.poll(() => fitted.value).toBe(1)
  })
  it('leaves Space to a focused button, which the browser presses', async () => {
    const pressed = ref(0)
    const WithButton = defineComponent({
      setup() {
        const canvas = ref<HTMLElement>()
        useCanvasView(canvas, ref(), { scale: () => 1, zoom: () => {}, fit: () => {} })
        return () => h('div', { ref: canvas }, [h('button', { onClick: () => pressed.value++ }, 'Publish')])
      },
    })
    await mountInApp(() => h(WithButton))
    ;(page.getByRole('button', { name: 'Publish' }).element() as HTMLElement).focus()
    await userEvent.keyboard(' ')
    await expect.poll(() => pressed.value).toBe(1)
  })
})
