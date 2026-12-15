import { onMounted, onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'

// Until it's measured, or with no ResizeObserver (a server, a test), the width is undefined and no width rule holds.
export function useWidth(element: Readonly<Ref<HTMLElement | undefined>>): Readonly<Ref<number | undefined>> {
  const width = ref<number>()
  let observer: ResizeObserver | undefined
  let observed: HTMLElement | undefined

  // The element can arrive after mounting, or change: a widget's root is drawn only while it has a definition.
  function follow(target: HTMLElement | undefined) {
    if (target === observed) return
    observer?.disconnect()
    observer = undefined
    observed = target
    if (!target || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(([entry]) => {
      if (entry) width.value = entry.contentRect.width
    })
    observer.observe(target)
  }

  onMounted(() => follow(element.value))
  watch(element, follow, { flush: 'post' })
  onScopeDispose(() => observer?.disconnect())
  return width
}
