import type { Bridge } from '../types'
import type { Send } from './send'

export function lifecycleActions(bridge: Bridge, send: Send, emit: (event: 'ready') => void) {
  return {
    // Once: the native side shows the page only after it's drawn.
    ready() {
      if (bridge.isReady) return
      bridge.isReady = true
      send({ type: 'ready' })
      emit('ready')
    },
  }
}
