import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { fitScale, gridSpacing, useCanvasView, zoomByWheel } from '@/composables/useCanvasView'

describe('gridSpacing', () => {
  it('spaces the dots by the zoom, doubled or halved to stay between 12px and 24px apart', () => {
    expect(gridSpacing(1)).toBe(18)
    expect(gridSpacing(0.5)).toBe(18)
    expect(gridSpacing(0.25)).toBe(18)
    expect(gridSpacing(2)).toBe(18)
    expect(gridSpacing(1.2)).toBeCloseTo(21.6)
  })
})

describe('fitScale', () => {
  const view = { width: 1160, height: 1000 }
  it('is as big as the content can be and still show whole, room left round it, in steps of 5%', () => {
    expect(fitScale({ width: 500, height: 400 }, view, { scale: 1 })).toBe(1.5)
    expect(fitScale({ width: 1000, height: 400 }, view, { scale: 1 })).toBe(1)
    expect(fitScale({ width: 1000, height: 1000 }, view, { scale: 1 })).toBe(0.8)
  })
  it('measures the content at 100%, whatever it is drawn at now', () => {
    expect(fitScale({ width: 500, height: 500 }, view, { scale: 0.5 })).toBe(0.8)
  })
  it('never goes under a quarter', () => {
    expect(fitScale({ width: 99999, height: 10 }, view, { scale: 1 })).toBe(0.25)
  })
})

describe('zoomByWheel', () => {
  it('zooms in as the wheel goes up, out as it goes down, to the nearest percent, between a quarter and three times', () => {
    expect(zoomByWheel(1, -10)).toBe(1.11)
    expect(zoomByWheel(1, 10)).toBe(0.9)
    expect(zoomByWheel(0.25, 100)).toBe(0.25)
    expect(zoomByWheel(3, -100)).toBe(3)
  })
})

describe('useCanvasView', () => {
  it('zooms on a pinch (or ⌘ and the wheel), and leaves a plain scroll to scroll', async () => {
    const canvas = ref()
    let zoom = 1
    mount(
      defineComponent({
        setup() {
          useCanvasView(canvas, ref(), { scale: () => zoom, zoom: (value) => (zoom = value), fit: () => {} })
          return () => h('div', { ref: canvas })
        },
      }),
      { attachTo: document.body },
    )
    await nextTick()
    const wheel = ({ ctrlKey = false, ...init }) => {
      const event = new WheelEvent('wheel', { cancelable: true, ...init })
      // happy-dom's WheelEvent leaves the modifier keys out.
      Object.defineProperty(event, 'ctrlKey', { value: ctrlKey })
      canvas.value.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(wheel({ deltaY: 10 })).toBe(false)
    expect(zoom).toBe(1)
    expect(wheel({ deltaY: -10, ctrlKey: true })).toBe(true)
    expect(zoom).toBe(1.11)
  })

  it('grabs while Space is held, outside a field', async () => {
    let view: ReturnType<typeof useCanvasView> | undefined
    mount(defineComponent({ setup: () => ((view = useCanvasView(ref(), ref(), { scale: () => 1, zoom() {}, fit() {} })), () => h('div')) }))
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))
    expect(view!.space.value).toBe(true)
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }))
    expect(view!.space.value).toBe(false)
  })

  it('leaves Space to a focused button or switch, which it presses', async () => {
    let view: ReturnType<typeof useCanvasView> | undefined
    const Canvas = defineComponent({
      setup: () => (
        (view = useCanvasView(ref(), ref(), { scale: () => 1, zoom() {}, fit() {} })),
        () => h('div', [h('button'), h('span', { role: 'switch' })])
      ),
    })
    const wrapper = mount(Canvas, { attachTo: document.body })
    for (const control of [wrapper.get('button').element, wrapper.get('[role="switch"]').element]) {
      const press = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true })
      control.dispatchEvent(press)
      expect([press.defaultPrevented, view!.space.value]).toEqual([false, false])
    }
    wrapper.unmount()
  })
})
