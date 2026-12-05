import { ref } from 'vue'
import { useTimeoutFn } from '@vueuse/core'

/**
 * Something that asks once before it acts, as a button or a menu item: the first `ask()` sets `asking` (the label
 * turns into the question), the second runs `act`. Left alone for `wait` ms, it stops asking.
 */
export function useConfirmTwice<Result>(act: () => Result, { wait = 4000 }: { wait?: number } = {}) {
  const asking = ref(false)
  const giveUp = useTimeoutFn(() => (asking.value = false), wait, { immediate: false })
  const stop = () => {
    giveUp.stop()
    asking.value = false
  }
  function ask(): Result | undefined {
    if (!asking.value) {
      asking.value = true
      giveUp.start()
      return undefined
    }
    stop()
    return act()
  }
  return { asking, ask, stop }
}
