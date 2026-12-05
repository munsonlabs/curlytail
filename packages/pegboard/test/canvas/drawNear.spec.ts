import { afterEach, expect, it, vi } from 'vite-plus/test'
import { drawWhenNear } from '@/composables/useNear'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

/** An `IntersectionObserver` the test says is near, element by element. */
function stubObserver() {
  type Heard = (entries: Partial<IntersectionObserverEntry>[]) => void
  const observers = new Map<object, Heard>()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      callback: Heard
      constructor(callback: Heard) {
        this.callback = callback
      }
      observe(el: object) {
        observers.set(el, this.callback)
      }
      disconnect() {}
    },
  )
  return { comeNear: (el: object) => observers.get(el)?.([{ isIntersecting: true }]) }
}

it('draws one at a time while idle, in order, and at once when near', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('requestIdleCallback', undefined)
  const { comeNear } = stubObserver()
  const drawn: string[] = []
  // Stand-ins for elements: the stubbed observer only keys on them.
  const els = ['a', 'b', 'c'].map((id) => ({ id }) as unknown as Element)
  els.forEach((el) => drawWhenNear(el, () => drawn.push(el.id)))

  comeNear(els[2])
  expect(drawn).toEqual(['c'])
  await vi.advanceTimersByTimeAsync(16)
  expect(drawn).toEqual(['c', 'a'])
  await vi.advanceTimersByTimeAsync(16)
  expect(drawn).toEqual(['c', 'a', 'b'])
  comeNear(els[0])
  expect(drawn).toEqual(['c', 'a', 'b'])
})

it('stops waiting when asked, drawing nothing', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('requestIdleCallback', undefined)
  stubObserver()
  const draw = vi.fn()
  drawWhenNear({} as Element, draw)!()
  await vi.advanceTimersByTimeAsync(100)
  expect(draw).not.toHaveBeenCalled()
})

it('draws at once where nothing can say what’s near', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const draw = vi.fn()
  drawWhenNear({} as Element, draw)
  expect(draw).toHaveBeenCalledOnce()
})
