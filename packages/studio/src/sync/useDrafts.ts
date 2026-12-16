import type { Definition } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'

export function useDrafts(
  client: Pick<Client, 'drafts' | 'saveDrafts'>,
  library: string,
  { seed = [], delay }: { seed?: Definition[]; delay?: number } = {},
) {
  const { value: widgets, ...rest } = useSynced<Definition[]>({
    load: async () => (await client.drafts(library)) as Definition[],
    save: (list) => client.saveDrafts(library, list),
    seed,
    fresh: (drafts) => !drafts.length,
    delay,
  })
  return { widgets, ...rest }
}
