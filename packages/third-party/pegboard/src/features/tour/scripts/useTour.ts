import { computed, nextTick, ref, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { BaseReference } from '../../../types/base'
import type { Tour, TourTarget } from '../../../types/tour'

/** Where a step with no target is shown: a point at the middle of the window. */
const middleOfWindow: BaseReference = {
  getBoundingClientRect: () => new DOMRect(window.innerWidth / 2, window.innerHeight / 2, 0, 0),
}

/**
 * Steps through `steps`, one popover's worth at a time: which is shown, and the element it points at (`reference`),
 * scrolled into view as each is shown.
 */
export function useTour<Step extends { target?: MaybeRefOrGetter<TourTarget> }>(
  steps: () => Step[],
  { scrollIntoView }: { scrollIntoView: ScrollIntoViewOptions },
): Tour<Step> {
  const open = ref(false)
  const shownIndex = ref(0)
  const total = computed(() => steps().length)
  const index = computed({
    get: () => Math.min(Math.max(shownIndex.value, 0), Math.max(total.value - 1, 0)),
    set: (next: number) => (shownIndex.value = next),
  })
  const current = computed(() => steps()[index.value])
  const hasNext = computed(() => index.value < total.value - 1)
  const hasPrev = computed(() => index.value > 0)
  const reference = computed(() => {
    if (!open.value || typeof window === 'undefined') return undefined
    return toValue(current.value?.target) ?? middleOfWindow
  })

  function goTo(next: number) {
    index.value = next
    if (total.value > 0) open.value = true
  }
  const start = (first = 0) => goTo(first)
  const next = () => (hasNext.value ? index.value++ : finish())
  const prev = () => hasPrev.value && index.value--
  const finish = () => (open.value = false)

  watch(total, (count) => count === 0 && finish())
  watch([open, index], () => {
    if (!open.value) return
    void nextTick(() => {
      const target = reference.value
      if (target instanceof Element) target.scrollIntoView(scrollIntoView)
    })
  })

  return { open, index, current, reference, total, hasNext, hasPrev, start, next, prev, goTo, finish }
}
