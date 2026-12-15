import { watch } from 'vue'
import type { Ref } from 'vue'
import type { Kit, ViewEvent } from '../types'

export interface ViewTracking {
  element: Readonly<Ref<HTMLElement | undefined>>
  kit: () => Kit
  view: () => ViewEvent
}

// Told once per widget id, when half of it is on screen; no observer at all for a kit without a track.
export function trackViews({ element, kit, view }: ViewTracking): void {
  let viewed: string | undefined
  watch(
    [element, () => view().widget, () => kit().track],
    ([drawn, widget, track], _before, onCleanup) => {
      if (!drawn || !track || viewed === widget || typeof IntersectionObserver === 'undefined') return
      const visibility = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return
          viewed = widget
          visibility.disconnect()
          track(view())
        },
        { threshold: 0.5 },
      )
      visibility.observe(drawn)
      onCleanup(() => visibility.disconnect())
    },
    { immediate: true, flush: 'post' },
  )
}
