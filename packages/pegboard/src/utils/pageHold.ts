import { computed, ref } from 'vue'

const holds = ref(0)

/**
 * Whether anything on the page would be lost by reloading it now: a change waiting to save, an answer being made or
 * waiting to be kept. Something that reloads the page on its own (onto a new build, say) waits while it's held.
 */
export const pageHeld = computed(() => holds.value > 0)

/** Holds the page while something on it would be lost by a reload: answers how to let go, once. */
export function holdPage(): () => void {
  holds.value++
  let held = true
  return () => {
    if (held) holds.value--
    held = false
  }
}
