import type { Bridge } from '../types'
import type { Send } from './send'

export function feedActions(bridge: Bridge, send: Send) {
  return {
    // One page at a time, and none past the last: the native side's next `stories` update brings it.
    loadMore() {
      if (!bridge.more || bridge.loadingMore) return
      bridge.loadingMore = true
      send({ type: 'more' })
    },
  }
}
