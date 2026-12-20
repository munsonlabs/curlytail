import { reactive } from 'vue'
import { bridgeActions } from './actions'
import { createEvents } from './events'
import { applyUpdate } from './incoming'
import type { AppUpdate, Bridge, NativeSide } from './types'

// What the bridge holds to begin with, from what the native side gave the page.
const stateOf = (native: NativeSide) => ({
  publication: native.publication,
  view: native.view ?? 'timeline',
  subscriber: native.subscriber,
  stories: native.stories,
  more: native.more ?? false,
  loadingMore: false,
  stalled: false,
  saved: new Set(native.saved),
  read: new Set(native.read ?? []),
  followed: native.followed ?? {},
  playing: undefined as string | undefined,
  editions: native.editions ?? [],
  downloads: {},
  strings: native.strings ?? {},
  adTargeting: native.adTargeting ?? {},
})

export function nativeBridge(native: NativeSide): Bridge {
  const events = createEvents()
  const bridge = reactive(stateOf(native)) as unknown as Bridge
  Object.assign(
    bridge,
    bridgeActions(bridge, (message) => native.send(message)),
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
