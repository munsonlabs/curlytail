import type { TokenValues } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'

export function useLibraryTheme(client: Pick<Client, 'theme' | 'saveTheme'>, library: string, { delay }: { delay?: number } = {}) {
  const { value: vars, ...rest } = useSynced<TokenValues>({
    load: async () => (await client.theme(library)) as TokenValues,
    save: (value) => client.saveTheme(library, value),
    delay,
    empty: {},
  })
  return { vars, ...rest }
}
