import { useSynced } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'

// A library that never had layouts (null) starts from the seed; one emptied stays empty.
export function useLayouts(client: Pick<Client, 'layouts' | 'saveLayouts'>, library: string, { seed = [] }: { seed?: unknown[] } = {}) {
  const { value: layouts, ...rest } = useSynced<unknown[] | null>({
    load: () => client.layouts(library),
    save: (list) => client.saveLayouts(library, list ?? []),
    seed,
    fresh: (list) => list == null,
  })
  return { layouts, ...rest }
}
