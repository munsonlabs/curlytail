import type { Definition } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { SyncClient, SyncOptions } from '../types'

export function useDrafts(client: Pick<SyncClient, 'drafts' | 'saveDrafts'>, library: string, { seed = [], delay }: SyncOptions<Definition[]> = {}) {
  const { value: widgets, ...rest } = useSynced<Definition[]>({
    load: async () => (await client.drafts(library)) as Definition[],
    save: (list) => client.saveDrafts(library, list),
    seed,
    fresh: (drafts) => !drafts.length,
    delay,
  })
  return { widgets, ...rest }
}
