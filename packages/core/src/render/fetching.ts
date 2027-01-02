import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import type { EffectScope, Ref } from 'vue'
import { fetchSpecUrl, isFetchable, MIN_REFRESH_SECONDS } from '../definitions/fetch'
import type { FetchSpec, Fetched, Kit } from '../types'
import { fetchAnswer } from './fetchAnswer'

interface FetchingWith {
  kit: () => Kit
  data: Readonly<Ref<unknown>>
  context: () => unknown
}

function useFetched(spec: () => FetchSpec | undefined, { kit, data, context }: FetchingWith): Fetched {
  const url = computed(() => fetchSpecUrl(spec(), data.value))
  const answer = shallowRef<unknown>()
  const loading = ref(false)
  const failed = ref(false)

  async function load(target: string) {
    loading.value = answer.value === undefined
    try {
      const json = await fetchAnswer(kit(), target, { reader: spec()?.reader, context: context(), data: data.value })
      // An answer for a URL the widget has moved on from is never drawn.
      if (target !== url.value) return
      answer.value = json
      failed.value = false
    } catch {
      if (target === url.value) failed.value = true
    } finally {
      if (target === url.value) loading.value = false
    }
  }

  let timer: ReturnType<typeof setInterval> | undefined
  watch(
    [url, () => spec()?.refreshSeconds, () => spec()?.reader],
    ([target, refreshSeconds]) => {
      clearInterval(timer)
      answer.value = undefined
      loading.value = false
      failed.value = false
      if (!target) return
      if (!isFetchable(target)) return void (failed.value = true)
      void load(target)
      if (refreshSeconds) timer = setInterval(() => load(target), Math.max(refreshSeconds, MIN_REFRESH_SECONDS) * 1000)
    },
    { immediate: true },
  )
  onScopeDispose(() => clearInterval(timer))

  return { data: answer, loading, failed }
}

// Each of a widget's fetches set up the first time a node reads it, once, inside the widget's scope, so its timer
// stops when the widget unmounts.
export function fetchesIn(scope: EffectScope, specOf: (name: string) => FetchSpec | undefined, using: FetchingWith): (name: string) => Fetched {
  const made = new Map<string, Fetched>()
  return (name) => {
    let fetched = made.get(name)
    if (!fetched) made.set(name, (fetched = scope.run(() => useFetched(() => specOf(name), using))!))
    return fetched
  }
}
