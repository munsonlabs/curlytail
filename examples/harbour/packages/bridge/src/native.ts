import { reactive } from 'vue'
import type { HeraldBridge, HeraldNative } from './types'

export function nativeBridge(native: HeraldNative): HeraldBridge {
  const bridge: HeraldBridge = reactive({
    publication: native.publication,
    subscriber: native.subscriber,
    stories: native.stories,
    saved: new Set(native.saved),
    openStory: (id: string) => native.send({ type: 'open', id }),
    toggleSave: (id: string) => {
      if (!bridge.saved.delete(id)) bridge.saved.add(id)
      native.send({ type: 'save', id, saved: bridge.saved.has(id) })
    },
    track: (name: string, detail: Record<string, unknown> = {}) => native.send({ type: 'track', name, ...detail }),
  })
  return bridge
}
