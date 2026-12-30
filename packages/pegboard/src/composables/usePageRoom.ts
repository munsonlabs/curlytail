import { computed, hasInjectionContext, inject, provide, type ComputedRef, type InjectionKey } from 'vue'
import { useWindowSize } from '@vueuse/core'

/** The room a page has across, in px. */
export interface PageRoom {
  /** Its left edge, from the window's. */
  left: number
  /** Its right edge, from the window's left. */
  right: number
  width: number
}

const PAGE_ROOM: InjectionKey<ComputedRef<PageRoom>> = Symbol('pegboard page room')

export const providePageRoom = (room: ComputedRef<PageRoom>) => provide(PAGE_ROOM, room)

// Infinitely wide with no window (a test, the server).
function windowRoom(): ComputedRef<PageRoom> {
  const { width } = useWindowSize()
  return computed(() => ({ left: 0, right: width.value, width: width.value }))
}

/** The room the page has: the window's, less what panels pinned beside it in a `BaseApp` take. */
export const usePageRoom = (): ComputedRef<PageRoom> => (hasInjectionContext() ? inject(PAGE_ROOM, null) : null) ?? windowRoom()
