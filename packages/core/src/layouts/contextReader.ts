import { computed, effectScope, onScopeDispose, shallowRef, toValue } from 'vue'
import type { EffectScope, MaybeRefOrGetter } from 'vue'
import { parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'
import type { Kit, ValueReader } from '../types'

// A page has no item: only the kit's open sources, the app's context, answer it, each set up with none. Called in a
// component's setup.
export function useContextReader(kit: MaybeRefOrGetter<Kit | undefined>, context?: MaybeRefOrGetter<unknown>): ValueReader {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  // Set up afresh for each kit and context, in a scope of their own, so the ones before stop.
  let setUp: EffectScope | undefined
  const sources = computed(() => {
    const currentKit = toValue(kit)
    const currentContext = toValue(context)
    setUp?.stop()
    setUp = scope.run(() => effectScope())!
    return sourcesIn(
      setUp,
      (id) => (currentKit?.sources[id]?.open ? currentKit.sources[id] : undefined),
      () => ({ data: shallowRef(undefined), index: shallowRef(0), context: currentContext }),
    )
  })
  return (path) => {
    const { source, keys } = parsePath(path)
    return readPath(sources.value(source), keys)
  }
}
