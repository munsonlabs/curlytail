import type { Bridge } from 'example-bridge'
import { onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import type { Ref } from 'vue'
import { watchNear } from './near'

// The next page asked for while the end of the timeline is near, again as long as it stays near, until the last or
// one that brought nothing (the bridge's `stalled`).
export function useMoreStories(bridge: Bridge, canLoad: Ref<boolean>) {
  const end = ref<HTMLElement>()
  const nearEnd = ref(false)
  const watching = ref(true)

  watchEffect(() => {
    if (canLoad.value && nearEnd.value && bridge.more && !bridge.loadingMore && !bridge.stalled) bridge.loadMore()
  })

  let stop: (() => void) | undefined
  onMounted(() => {
    stop = watchNear(end.value!, (near) => (nearEnd.value = near), '600px')
    watching.value = !!stop
  })
  onBeforeUnmount(() => stop?.())

  return { end, watching }
}
