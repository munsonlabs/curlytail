import { reactive } from 'vue'
import { bridgeActions } from './actions'
import { createEvents } from './events'
import { applyUpdate } from './incoming'
import { stateOf } from './store'
import type { AppUpdate, Bridge, NativeSide } from './types'

export function nativeBridge(native: NativeSide): Bridge {
  const events = createEvents()
  const bridge = reactive(stateOf(native)) as unknown as Bridge
  Object.assign(
    bridge,
    bridgeActions(bridge, (message) => native.send(message), events.emit),
    {
      receive(update: AppUpdate) {
        applyUpdate(bridge, update)
        events.emit(update.type, update)
      },
      on: events.on,
    },
  )
  native.listen?.((update) => bridge.receive(update))
  return bridge
}
