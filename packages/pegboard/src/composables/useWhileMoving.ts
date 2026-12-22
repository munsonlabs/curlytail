import { defaultDocument, defaultWindow, useEventListener, useMutationObserver, useRafFn } from '@vueuse/core'

// Frames measured the same in a row before it rests.
const STILL_FRAMES = 10

// What could move what's measured: a scroll anywhere, the window resized, the pointer or a key, or the page changing.
const WINDOW_EVENTS = ['scroll', 'resize']
const PAGE_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'transitionrun', 'animationstart']

/**
 * Runs `measure` each frame while what it measures moves, and rests once it's been still for a few frames, woken again
 * by whatever could move it. `measure` answers whether it changed.
 */
export function useWhileMoving(measure: () => boolean) {
  let still = 0
  let following = false
  const frames = useRafFn(
    () => {
      still = measure() ? 0 : still + 1
      if (still >= STILL_FRAMES) frames.pause()
    },
    { immediate: false },
  )
  function wake() {
    if (!following) return
    still = 0
    frames.resume()
  }
  const listening = { capture: true, passive: true }
  for (const event of WINDOW_EVENTS) useEventListener(defaultWindow, event, wake, listening)
  for (const event of PAGE_EVENTS) useEventListener(defaultDocument, event, wake, listening)
  useMutationObserver(defaultDocument?.body, wake, { subtree: true, childList: true, attributes: true, characterData: true })

  return {
    start() {
      following = true
      measure()
      wake()
    },
    stop() {
      following = false
      frames.pause()
    },
  }
}
