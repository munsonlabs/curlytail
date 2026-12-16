import type { Definition } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'

export function useDrafts(client: Pick<Client, 'drafts' | 'saveDrafts'>, library: string, { seed = [] }: { seed?: Definition[] } = {}) {
  const { value: widgets, ...rest } = useSynced<Definition[]>({
    load: async () => (await client.drafts(library)) as Definition[],
    save: (list) => client.saveDrafts(library, list),
    seed,
    // With no seed, an empty library stays as it is: saving none over none would only be another revision.
    fresh: (drafts) => !drafts.length && seed.length > 0,
  })
  return { widgets, ...rest }
}
