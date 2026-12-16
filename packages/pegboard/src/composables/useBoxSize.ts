import { shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useResizeObserver } from '@vueuse/core'

interface Size {
  width: number
  height: number
}

/** The room inside `element`, past its padding, as layout gives it. */
function contentSize(element: HTMLElement): Size {
  const style = getComputedStyle(element)
  return {
    width: element.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight),
    height: element.clientHeight - Number.parseFloat(style.paddingTop) - Number.parseFloat(style.paddingBottom),
  }
}

/**
 * The size of what's inside `target` (an element, or nothing yet): measured as soon as the element is there, then again
 * each time it changes size. VueUse's `useElementSize` waits for its observer's first report on an element that comes
 * after mounting, which is only sent as the browser next draws, and a busy browser can take seconds to.
 */
export function useBoxSize(target: MaybeRefOrGetter<HTMLElement | null | undefined>) {
  const width = shallowRef(0)
  const height = shallowRef(0)
  const take = (size: Size) => {
    width.value = size.width
    height.value = size.height
  }

  watch(
    () => toValue(target),
    (element) => take(element ? contentSize(element) : { width: 0, height: 0 }),
    { immediate: true, flush: 'post' },
  )
  useResizeObserver(target, ([entry]) => take(entry.contentRect))

  return { width, height }
}
