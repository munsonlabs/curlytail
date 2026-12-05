import { ref, watch, type Ref } from 'vue'

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * The category a chart reads out: the one pointed at, or, while it's focused, the one the arrows (and Home, End) have
 * moved to; Escape and leaving put it away. `count` is how many categories there are.
 */
export function useChartCursor(count: Ref<number>) {
  const active = ref<number | null>(null)
  const clamp = (index: number) => Math.min(Math.max(index, 0), count.value - 1)

  watch(count, () => {
    if (active.value !== null && active.value >= count.value) active.value = null
  })

  function point(index: number | null) {
    active.value = index === null || !count.value ? null : clamp(index)
  }

  function onKeydown(event: KeyboardEvent) {
    if (!count.value) return
    const step = STEPS[event.key]
    if (step) point(active.value === null ? (step > 0 ? 0 : count.value - 1) : active.value + step)
    else if (event.key === 'Home') point(0)
    else if (event.key === 'End') point(count.value - 1)
    else if (event.key === 'Escape' && active.value !== null) point(null)
    else return
    event.preventDefault()
  }

  return { active, point, onKeydown, onFocus: () => point(active.value ?? 0), onLeave: () => point(null) }
}
