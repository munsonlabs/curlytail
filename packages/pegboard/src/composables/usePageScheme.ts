import { computed, hasInjectionContext, inject, provide, type InjectionKey, type Ref, type WritableComputedRef } from 'vue'
import { useColorMode } from '@vueuse/core'
import type { AppScheme, PageScheme } from '../types/page'

interface SchemeMode {
  mode: Ref<string>
  given: boolean
}

const SCHEME_MODE: InjectionKey<SchemeMode> = Symbol('pegboard scheme mode')

// The app's own scheme can't be picked inside it, so a pick is dropped.
const followed = (given: () => AppScheme) => computed({ get: given, set: () => {} })

/**
 * A `BaseApp`'s scheme, on its contained `root`, else on `<html>`: the one the app gives, else what's picked in it. A
 * root's is remembered apart from the page's, so an app's own `useColorMode` never follows it, and is changed without the
 * page's moment of no transitions.
 */
export function provideSchemeMode(root: Readonly<Ref<HTMLElement | null>> | undefined, given: () => AppScheme | undefined) {
  const selector = root ?? 'html'
  const disableTransition = !root
  const scheme = given()
  const mode = scheme
    ? useColorMode({ selector, storageRef: followed(() => given() ?? scheme), disableTransition })
    : useColorMode({ selector, storageKey: root ? 'pegboard-contained-scheme' : undefined, disableTransition })
  provide(SCHEME_MODE, { mode, given: !!scheme })
}

const providedMode = () => (hasInjectionContext() ? inject(SCHEME_MODE, undefined) : undefined)

/** Whether the scheme can be picked: not once the app's given its `BaseApp` one. */
export const schemePickable = () => !providedMode()?.given

/**
 * The page's scheme, `'light'` or `'dark'`, remembered in this browser: VueUse's `useColorMode`, so `dark` on `<html>`,
 * or on a `contained` `BaseApp`'s root. Set it to change the editor's theme; read it to draw widgets that follow the editor.
 * Given by the app (`BaseApp`'s `scheme`), it's that one, and setting it changes nothing.
 */
export function usePageScheme(): WritableComputedRef<PageScheme> {
  const mode = providedMode()?.mode ?? useColorMode()
  return computed({
    get: () => (mode.value === 'dark' ? 'dark' : 'light'),
    set: (scheme) => (mode.value = scheme),
  })
}
