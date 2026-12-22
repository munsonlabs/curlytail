import { useContainedRoot } from './useContainedRoot'

export interface FixedFrame {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Where a `position: fixed` part is placed against, in the window's pixels: the window, or a `contained` `BaseApp`'s
 * root, which its layout containment makes the box its fixed parts are placed in. Subtract its corner from an
 * element's `getBoundingClientRect()` to place a part over that element.
 */
export function useFixedFrame(): () => FixedFrame {
  const root = useContainedRoot()
  return () => {
    const element = root?.value
    if (!element) return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
    const { left, top, width, height } = element.getBoundingClientRect()
    return { left, top, width, height }
  }
}
