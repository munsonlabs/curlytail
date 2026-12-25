import { watch } from 'vue'
import type { Ref } from 'vue'
import type { Kit, ViewEvent } from '../types'

interface Reporting {
  element: Readonly<Ref<HTMLElement | undefined>>
  kit: () => Kit
  view: () => ViewEvent
}

// Only the outermost's: a widget inside another is part of that one's view and size.
export function reportWidget({ element, kit, view }: Reporting): void {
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

  watch(
    [element, () => kit().library?.drew],
    ([drawn, drew], _before, onCleanup) => {
      if (!drawn || !drew || typeof ResizeObserver === 'undefined') return
      const sizes = new ResizeObserver(([entry]) => {
        const box = entry?.borderBoxSize?.[0]
        if (box) drew(view().widget, box.inlineSize, box.blockSize)
      })
      sizes.observe(drawn)
      onCleanup(() => sizes.disconnect())
    },
    { immediate: true, flush: 'post' },
  )
}
