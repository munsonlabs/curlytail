import { ref } from 'vue'
import { useTimeoutFn } from '@vueuse/core'
import type { CopiedOptions } from './CopyButton.types'

/**
 * Copying to the clipboard, said where it was asked for rather than with a toast: `copy(text)` writes `text` and sets
 * `copied` for `wait` ms, answering whether it worked. A browser that won't (an insecure page, a refused permission)
 * calls `failed` with why instead.
 */
export function useCopied({ wait = 2000, failed }: CopiedOptions = {}) {
  const copied = ref(false)
  const settle = useTimeoutFn(() => (copied.value = false), wait, { immediate: false })
  const reset = () => {
    settle.stop()
    copied.value = false
  }
  async function copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
    } catch (error) {
      reset()
      failed?.(error)
      return false
    }
    copied.value = true
    settle.start()
    return true
  }
  return { copied, copy }
}
