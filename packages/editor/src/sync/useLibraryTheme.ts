import type { TokenValues } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { SyncClient, SyncOptions } from '../types'

export function useLibraryTheme(
  client: Pick<SyncClient, 'theme' | 'saveTheme'>,
  library: string,
  { delay }: Omit<SyncOptions<TokenValues>, 'seed'> = {},
) {
  const { value: vars, ...rest } = useSynced<TokenValues>({
    load: async () => (await client.theme(library)) as TokenValues,
    save: (value) => client.saveTheme(library, value),
    delay,
    empty: {},
  })
  return { vars, ...rest }
}
