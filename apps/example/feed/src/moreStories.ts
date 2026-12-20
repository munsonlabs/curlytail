import type { Bridge } from 'example-bridge'
import { onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import type { Ref } from 'vue'
import { watchNear } from './near'

// The next page asked for while the end of the timeline is near, again as long as it stays near, until the last; a
// page that came back with nothing waits for the reader to try again rather than asking on and on.
export function useMoreStories(bridge: Bridge, canLoad: Ref<boolean>) {
  const end = ref<HTMLElement>()
  const nearEnd = ref(false)
  const watching = ref(true)
  const stalled = ref(false)
  let before = 0

  function loadMore() {
    stalled.value = false
    before = bridge.stories.length
    bridge.loadMore()
  }

  watch(
    () => bridge.loadingMore,
    (loading, was) => {
      if (was && !loading) stalled.value = bridge.more && bridge.stories.length === before
    },
  )
  watchEffect(() => {
    if (canLoad.value && nearEnd.value && bridge.more && !bridge.loadingMore && !stalled.value) loadMore()
  })

  let stop: (() => void) | undefined
  onMounted(() => {
    stop = watchNear(end.value!, (near) => (nearEnd.value = near), '600px')
    watching.value = !!stop
  })
  onBeforeUnmount(() => stop?.())

  return { end, watching, stalled, loadMore }
}
