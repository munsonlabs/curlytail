import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { isClient, useIntervalFn } from '@vueuse/core'
import { formatDuration } from '../utils/formatDuration'
import type { Moment } from '../types/feedback'

/**
 * The time since `since` (a time, or a ref or getter of one), ticking each second while `running` is true, and
 * stopping at `until` once there is one. `elapsed` is milliseconds; `text` is it formatted, as `formatDuration` does.
 */
export function useElapsed(
  since: MaybeRefOrGetter<Moment | null | undefined>,
  { running = true, until }: { running?: MaybeRefOrGetter<boolean>; until?: MaybeRefOrGetter<Moment | null | undefined> } = {},
) {
  const now = ref(Date.now())
  const clock = useIntervalFn(() => (now.value = Date.now()), 1000, { immediate: false })
  watch(
    () => !!toValue(running),
    (ticking) => {
      now.value = Date.now()
      // Never on a server, where nothing would ever stop it.
      if (ticking && isClient) clock.resume()
      else clock.pause()
    },
    { immediate: true },
  )

  const elapsed = computed(() => {
    const start = toValue(since)
    if (start === undefined || start === null || start === '') return 0
    const end = toValue(until)
    return Math.max(0, new Date(end ?? now.value).getTime() - new Date(start).getTime())
  })
  return { elapsed, text: computed(() => formatDuration(elapsed.value)) }
}
