import { useSynced } from '@curlytail/pegboard'
import type { SyncClient, SyncOptions } from '../types'

// A library that never had layouts (null) starts from the seed; one emptied stays empty.
export function useLayouts(client: Pick<SyncClient, 'layouts' | 'saveLayouts'>, library: string, { seed = [], delay }: SyncOptions<unknown[]> = {}) {
  const { value: layouts, ...rest } = useSynced<unknown[] | null>({
    load: () => client.layouts(library),
    save: (list) => client.saveLayouts(library, list ?? []),
    seed,
    fresh: (list) => list == null,
    delay,
  })
  return { layouts, ...rest }
}
