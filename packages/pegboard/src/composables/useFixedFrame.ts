import { useContainedRoot } from './useContainedRoot'
import { usePageRoom } from './usePageRoom'

export interface FixedFrame {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Where a `position: fixed` part is placed against, in the window's pixels: the page's room (the window, less a panel
 * pinned beside it, as the squeezed page contains its layout), or a `contained` `BaseApp`'s root, which its layout
 * containment makes the box its fixed parts are placed in. Subtract its corner from an element's
 * `getBoundingClientRect()` to place a part over that element.
 */
export function useFixedFrame(): () => FixedFrame {
  const root = useContainedRoot()
  const room = usePageRoom()
  return () => {
    const element = root?.value
    if (!element) return { left: room.value.left, top: 0, width: room.value.width, height: window.innerHeight }
    const { left, top, width, height } = element.getBoundingClientRect()
    return { left, top, width, height }
  }
}
