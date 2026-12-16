import { computed, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { freshScopes, pathReader, sourcesIn } from '../kit/sources'
import type { SourceReader } from '../kit/sources'
import type { ItemReader, Kit } from '../types'

// Called in a component's setup. Each item's sources are set up once, and all of them afresh when the items, the kit or
// the context change, so a feed fetched again stops the ones before.
export function useItemReader(
  kit: MaybeRefOrGetter<Kit | undefined>,
  items: MaybeRefOrGetter<readonly unknown[]>,
  context?: MaybeRefOrGetter<unknown>,
): ItemReader {
  const nextScope = freshScopes()
  const readerOf = computed(() => {
    toValue(items)
    const currentKit = toValue(kit)
    const currentContext = toValue(context)
    const itemsScope = nextScope()
    const made = new Map<unknown, SourceReader>()
    return (item: unknown): SourceReader => {
      if (!made.has(item))
        made.set(
          item,
          sourcesIn(
            itemsScope,
            (id) => currentKit?.sources[id],
            () => ({ data: shallowRef(item), index: shallowRef(0), context: currentContext }),
          ),
        )
      return made.get(item)!
    }
  })
  return (item) => pathReader(readerOf.value(item))
}
