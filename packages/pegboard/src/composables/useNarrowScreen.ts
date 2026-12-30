import { computed } from 'vue'
import { usePageRoom } from './usePageRoom'

/** The width, in px, a screen narrower than is a phone's: below it, panels and dialogs come up from the bottom. */
export const NARROW_BELOW = 640

/**
 * Whether the page is a phone's, narrower than `below` px, as it changes (a panel pinned beside it narrowing it too):
 * what a modal or a dock asks to draw itself as a sheet from the bottom instead.
 */
export function useNarrowScreen(below = NARROW_BELOW) {
  const room = usePageRoom()
  return computed(() => room.value.width < below)
}
