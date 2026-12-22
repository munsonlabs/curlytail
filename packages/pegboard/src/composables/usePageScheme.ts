import { computed, type Ref, type WritableComputedRef } from 'vue'
import { useColorMode } from '@vueuse/core'
import { useContainedRoot } from './useContainedRoot'
import type { PageScheme } from '../types/page'

/**
 * The scheme put on `root`, else on `<html>`. A root's is remembered apart from the page's, so an app's own `useColorMode`
 * never follows it, and is changed without the page's moment of no transitions.
 */
export const schemeMode = (root?: Readonly<Ref<HTMLElement | null>>) =>
  useColorMode(root ? { selector: root, storageKey: 'pegboard-contained-scheme', disableTransition: false } : {})

/**
 * The page's scheme, `'light'` or `'dark'`, remembered in this browser: VueUse's `useColorMode`, so `dark` on `<html>`,
 * or on a `contained` `BaseApp`'s root. Set it to change the editor's theme; read it to draw widgets that follow the editor.
 */
export function usePageScheme(): WritableComputedRef<PageScheme> {
  const mode = schemeMode(useContainedRoot())
  return computed({
    get: () => (mode.value === 'dark' ? 'dark' : 'light'),
    set: (scheme) => (mode.value = scheme),
  })
}
