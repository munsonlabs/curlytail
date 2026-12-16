import { afterEach, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick } from 'vue'
import { useGuidedTour } from '@/features/tour'
import { mountInApp } from '../../mount'

afterEach(() => vi.unstubAllGlobals())

it('scrolls a tour’s step into view at once, not smoothly, for a reader who’s asked for less motion', async () => {
  const real = window.matchMedia.bind(window)
  const reduced = { matches: true, media: '(prefers-reduced-motion: reduce)', addEventListener() {}, removeEventListener() {} }
  vi.stubGlobal('matchMedia', (query: string) => (query === reduced.media ? reduced : real(query)))
  const target = document.createElement('p')
  const scrollIntoView = vi.fn()
  target.scrollIntoView = scrollIntoView
  document.body.append(target)
  let tour: ReturnType<typeof useGuidedTour> | undefined
  const Tour = defineComponent({
    setup() {
      tour = useGuidedTour(() => [{ target: () => target, title: 'Here', body: 'This.' }])
      return () => h('div')
    },
  })
  await mountInApp(() => h(Tour))
  await nextTick()
  tour!.start()
  await expect.poll(() => scrollIntoView.mock.calls[0]).toEqual([{ behavior: 'instant', block: 'center' }])
  target.remove()
})

function mountAutoTour(idleFor: number) {
  let tour: ReturnType<typeof useGuidedTour> | undefined
  const Tour = defineComponent({
    setup() {
      tour = useGuidedTour(() => [{ title: 'Welcome', body: 'A look round.' }], { storageKey: 'idle-tour', autoStart: true, idleFor })
      return () => h('input', { 'aria-label': 'Name' })
    },
  })
  return { mounted: mountInApp(() => h(Tour)), tour: () => tour! }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

it('starts a first visit’s tour only once nothing’s been pressed or typed for a moment', async () => {
  localStorage.removeItem('idle-tour')
  const { mounted, tour } = mountAutoTour(300)
  await mounted
  for (const _ of [1, 2, 3, 4, 5]) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    await pause(100)
  }
  expect(tour().open.value).toBe(false)
  await expect.poll(() => tour().open.value).toBe(true)
})

it('waits while focus is in a field, and starts once it leaves', async () => {
  localStorage.removeItem('idle-tour')
  const { mounted, tour } = mountAutoTour(100)
  const screen = await mounted
  const field = screen.getByRole('textbox', { name: 'Name' })
  ;(field.element() as HTMLInputElement).focus()
  await pause(400)
  expect(tour().open.value).toBe(false)
  ;(field.element() as HTMLInputElement).blur()
  await expect.poll(() => tour().open.value).toBe(true)
})
