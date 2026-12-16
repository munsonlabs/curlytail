import { effectScope, onScopeDispose, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'
import type { SourceReader } from '../kit/sources'
import type { ItemReader, Kit } from '../types'

// Called in a component's setup: its sources stop with the component.
export function useItemReader(kit: MaybeRefOrGetter<Kit | undefined>, context?: MaybeRefOrGetter<unknown>): ItemReader {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const made = new WeakMap<object, SourceReader>()
  const sourcesOf = (item: unknown): SourceReader =>
    sourcesIn(
      scope,
      (id) => toValue(kit)?.sources[id],
      () => ({ data: shallowRef(item), index: shallowRef(0), context: toValue(context) }),
    )
  // An item that isn't an object can't be kept by, so its sources are set up each time it's read.
  const readerOf = (item: unknown): SourceReader => {
    if (typeof item !== 'object' || item === null) return sourcesOf(item)
    if (!made.has(item)) made.set(item, sourcesOf(item))
    return made.get(item)!
  }
  return (item) => {
    const sourceOf = readerOf(item)
    return (path) => {
      const { source, keys } = parsePath(path)
      return readPath(sourceOf(source), keys)
    }
  }
}
