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
  mountInApp(() => h(Tour))
  await nextTick()
  tour!.start()
  await expect.poll(() => scrollIntoView.mock.calls[0]).toEqual([{ behavior: 'instant', block: 'center' }])
  target.remove()
})
