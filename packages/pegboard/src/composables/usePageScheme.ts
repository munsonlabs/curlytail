import { computed, type WritableComputedRef } from 'vue'
import { useColorMode } from '@vueuse/core'
import type { PageScheme } from '../types/page'

/**
 * The page's scheme, `'light'` or `'dark'`, remembered in this browser: VueUse's `useColorMode`, so `dark` on `<html>`.
 * Set it to change the editor's theme; read it to draw widgets that follow the editor.
 */
export function usePageScheme(): WritableComputedRef<PageScheme> {
  const mode = useColorMode()
  return computed({
    get: () => (mode.value === 'dark' ? 'dark' : 'light'),
    set: (scheme) => (mode.value = scheme),
  })
}
