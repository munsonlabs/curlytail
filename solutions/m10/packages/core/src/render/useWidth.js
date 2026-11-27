import { onMounted, onScopeDispose, ref, watch } from 'vue'

/**
 * An element's width, kept as it resizes: what a widget's variant rules read. `element` is a ref; `initial` the width
 * until it's measured (undefined: none yet, so no width rule holds). Measured from when it's mounted, and followed
 * after: a widget's root, drawn only once it has a definition, is measured from when it's there.
 */
export function useWidth(element, initial) {
  const width = ref(initial)
  let observer
  let observed
  function follow(target) {
    if (target === observed) return
    observer?.disconnect()
    observer = undefined
    observed = target
    if (target?.nodeType !== 1 || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(([entry]) => (width.value = entry.contentRect.width))
    observer.observe(target)
  }
  onMounted(() => follow(element.value))
  watch(element, follow, { flush: 'post' })
  onScopeDispose(() => observer?.disconnect())
  return width
}
