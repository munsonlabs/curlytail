import { StorageSerializers, useStorage } from '@vueuse/core'
import type { Ref } from 'vue'

/**
 * A ref kept in this browser's localStorage under `key`, from `fallback` when there's nothing (or nothing
 * readable): where a panel sits, a mode someone picked. Set to `null`, it's removed. VueUse's `useStorage`, kept as
 * it was: JSON, nothing written until it changes, no other tab's changes read, and blocked storage (a private window)
 * keeping it for this visit only.
 */
export function useStored<Value>(key: string, fallback: Value): Ref<Value> {
  return useStorage<Value>(key, fallback, undefined, {
    serializer: StorageSerializers.object,
    writeDefaults: false,
    listenToStorageChanges: false,
    // At once, so a second one made straight after (another view, a test) reads it.
    flush: 'sync',
    onError: () => {},
  }) as Ref<Value>
}
