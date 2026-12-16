import { computed, effectScope, onScopeDispose, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { ValueReader } from '../definitions/match'
import { parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'
import type { Kit } from '../types'

// A page has no item: its sources are set up with none, so what they read is the app's context. Called in a component's setup.
export function useContextReader(kit: MaybeRefOrGetter<Kit | undefined>, context?: MaybeRefOrGetter<unknown>): ValueReader {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const sources = computed(() => {
    const currentKit = toValue(kit)
    const currentContext = toValue(context)
    return sourcesIn(
      scope,
      (id) => currentKit?.sources[id],
      () => ({ data: shallowRef(undefined), index: shallowRef(0), context: currentContext }),
    )
  })
  return (path) => {
    const { source, keys } = parsePath(path)
    return readPath(sources.value(source), keys)
  }
}
