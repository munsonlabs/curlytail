import type { TouchRegion } from '../types'
import type { Send } from './send'

// A carousel moving reports its regions on every frame: the native side hears only the last of a burst.
const SETTLE = 300

export function uiActions(send: Send) {
  let waiting: ReturnType<typeof setTimeout> | undefined
  return {
    toast: (kind: string) => void send({ type: 'toast', kind }),
    forwardTouches(regions: TouchRegion[]) {
      clearTimeout(waiting)
      waiting = setTimeout(() => send({ type: 'touches', regions }), SETTLE)
    },
  }
}
