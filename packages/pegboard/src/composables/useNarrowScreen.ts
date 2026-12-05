import { useMediaQuery } from '@vueuse/core'

/** The width, in px, a screen narrower than is a phone's: below it, panels and dialogs come up from the bottom. */
export const NARROW_BELOW = 640

/**
 * Whether the screen is a phone's, narrower than `below` px, as it changes: what a modal or a dock asks to draw itself
 * as a sheet from the bottom instead.
 */
export function useNarrowScreen(below = NARROW_BELOW) {
  return useMediaQuery(`(max-width: ${below - 0.02}px)`)
}
