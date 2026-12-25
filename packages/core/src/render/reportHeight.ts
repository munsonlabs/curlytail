import { watch } from 'vue'
import type { Ref } from 'vue'

type Drew = (id: string, width: number, height: number) => void

// Each size the widget's root is drawn at, told to its library, so a skeleton standing in for it can be as tall.
export function reportHeight(element: Readonly<Ref<HTMLElement | undefined>>, drew: () => Drew | undefined, id: () => string): void {
  watch(
    [element, drew],
    ([target, tell], _before, onCleanup) => {
      if (!target || !tell || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(([entry]) => {
        const box = entry?.borderBoxSize?.[0]
        if (box) tell(id(), box.inlineSize, box.blockSize)
      })
      observer.observe(target)
      onCleanup(() => observer.disconnect())
    },
    { immediate: true, flush: 'post' },
  )
}
