import { computed, ref, unref } from 'vue'
import type { ComputedRef, MaybeRef } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import type { MaybeComputedElementRef } from '@vueuse/core'
import type { Size } from '../../../types/canvas'

/**
 * How much to scale something `size` big (a ref, or a value) to fit the element `stage` is: never bigger than life,
 * leaving `margin` round it (for a tilt and its shadow, say).
 */
export function useFitScale(stage: MaybeComputedElementRef, size: MaybeRef<Size>, margin: { x: number; y: number }): ComputedRef<number> {
  const room = ref({ width: 0, height: 0 })
  useResizeObserver(stage, ([entry]) => (room.value = { width: entry.contentRect.width, height: entry.contentRect.height }))
  return computed(() => {
    if (!room.value.width) return 0.2
    const { width, height } = unref(size)
    return Math.max(0.1, Math.min(1, (room.value.width - margin.x) / width, (room.value.height - margin.y) / height))
  })
}
