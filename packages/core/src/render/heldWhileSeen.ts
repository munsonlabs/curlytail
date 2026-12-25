import { onScopeDispose, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { Definition } from '../types'

const sameWidget = (one: Definition, other: Definition): boolean => JSON.stringify(one) === JSON.stringify(other)

// Measured as it's asked, so a change straight after drawing doesn't wait for an observer's first word.
function onScreen(element: HTMLElement | undefined): boolean {
  const box = element?.getBoundingClientRect()
  return !!box && box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth
}

// A newer copy of the widget drawn (a refresh's) waits while it's on screen, so nothing moves under the reader, and is
// taken once it's off screen or the page is hidden. Another widget, or none, is taken at once, as is any change where
// `holds` says not to wait.
export function heldWhileSeen(
  latest: () => Definition | undefined,
  element: Readonly<Ref<HTMLElement | undefined>>,
  holds: () => boolean,
): Readonly<Ref<Definition | undefined>> {
  const drawn = shallowRef(latest())
  const take = () => void (drawn.value = latest())
  const waiting = () => drawn.value !== latest()

  // Watched only while a change waits, told as the widget leaves the screen.
  let observer: IntersectionObserver | undefined
  const stopWatching = () => {
    observer?.disconnect()
    observer = undefined
  }
  function takeOnceUnseen(target: HTMLElement) {
    observer ??= new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) return
      stopWatching()
      take()
    })
    observer.observe(target)
  }

  watch(latest, (next) => {
    const before = drawn.value
    const target = element.value
    const waits = holds() && typeof IntersectionObserver !== 'undefined' && onScreen(target) && before?.id === next?.id
    if (waits && before && next && !sameWidget(next, before)) return takeOnceUnseen(target!)
    stopWatching()
    take()
  })

  function whenHidden() {
    if (globalThis.document?.visibilityState !== 'hidden' || !waiting()) return
    stopWatching()
    take()
  }
  globalThis.document?.addEventListener('visibilitychange', whenHidden)
  onScopeDispose(() => {
    stopWatching()
    globalThis.document?.removeEventListener('visibilitychange', whenHidden)
  })
  return drawn
}
