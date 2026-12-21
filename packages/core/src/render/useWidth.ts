import { onMounted, onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'

// Past its padding, as a ResizeObserver's `contentRect` gives it; nothing for an element with no box (`display: none`).
function contentWidth(element: HTMLElement): number | undefined {
  if (!element.getClientRects().length) return undefined
  const style = getComputedStyle(element)
  return element.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0)
}

// With no ResizeObserver (a server, a test), the width is undefined and no width rule holds. `later` takes each of the
// observer's reports a frame after it: for a width that picks what resizes the element it measures, which, in the same
// frame, is a ResizeObserver loop.
export function useWidth(element: Readonly<Ref<HTMLElement | undefined>>, { later = false } = {}): Readonly<Ref<number | undefined>> {
  const width = ref<number>()
  let observer: ResizeObserver | undefined
  let observed: HTMLElement | undefined
  const take = (target: HTMLElement) => {
    const now = contentWidth(target)
    if (now !== undefined && observed === target) width.value = now
  }

  // The element can arrive after mounting, or change: a widget's root is drawn only while it has a definition. An
  // observer's first report comes only once the browser has drawn it, so it's measured as it arrives, and again before
  // it's first painted, once what's round it is drawn too (a layout sets its columns after its cells are mounted).
  function follow(target: HTMLElement | undefined) {
    if (target === observed) return
    observer?.disconnect()
    observer = undefined
    observed = target
    if (!target || typeof ResizeObserver === 'undefined') return
    take(target)
    requestAnimationFrame(() => take(target))
    observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const now = entry.contentRect.width
      if (later) requestAnimationFrame(() => (width.value = now))
      else width.value = now
    })
    observer.observe(target)
  }

  onMounted(() => follow(element.value))
  watch(element, follow, { flush: 'post' })
  onScopeDispose(() => {
    observer?.disconnect()
    observed = undefined
  })
  return width
}
