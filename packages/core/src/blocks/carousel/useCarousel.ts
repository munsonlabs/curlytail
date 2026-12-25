import { ref, watch } from 'vue'
import type { Ref } from 'vue'
import { nearestSlide, slidesOf } from './carousel'

// Where a carousel's row is scrolled to, read again as it scrolls, resizes, or its slides come and go.
export function useCarousel(row: Readonly<Ref<HTMLElement | null | undefined>>) {
  const count = ref(0)
  const current = ref(0)
  const atStart = ref(true)
  const atEnd = ref(true)

  function read() {
    const element = row.value
    if (!element) return
    const slides = slidesOf(element)
    count.value = slides.length
    atStart.value = element.scrollLeft <= 1
    atEnd.value = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1
    const rowStart = element.getBoundingClientRect().left
    const starts = slides.map((slide) => slide.getBoundingClientRect().left)
    current.value = nearestSlide(starts, rowStart, !atStart.value && atEnd.value)
  }

  watch(
    row,
    (element, _, onCleanup) => {
      if (!element) return
      read()
      element.addEventListener('scroll', read, { passive: true })
      const resized = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(read)
      resized?.observe(element)
      const changed = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(read)
      changed?.observe(element, { childList: true, subtree: true })
      onCleanup(() => {
        element.removeEventListener('scroll', read)
        resized?.disconnect()
        changed?.disconnect()
      })
    },
    { immediate: true },
  )

  function step(direction: 1 | -1) {
    const element = row.value
    if (!element) return
    const slide = slidesOf(element)[0]
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0
    const distance = slide ? slide.getBoundingClientRect().width + gap : element.clientWidth
    element.scrollBy({ left: direction * distance, behavior: 'smooth' })
  }

  function goTo(index: number) {
    const element = row.value
    const slide = element && slidesOf(element)[index]
    if (!element || !slide) return
    element.scrollBy({ left: slide.getBoundingClientRect().left - element.getBoundingClientRect().left, behavior: 'smooth' })
  }

  return { count, current, atStart, atEnd, step, goTo }
}
