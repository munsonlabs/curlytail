import type { IconSet } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'

export function useLibraryIcons(client: Pick<Client, 'icons' | 'saveIcons'>, library: string, { delay }: { delay?: number } = {}) {
  const { value: icons, ...rest } = useSynced<IconSet>({
    load: async () => (await client.icons(library)) as IconSet,
    save: (value) => client.saveIcons(library, value as Record<string, unknown>),
    delay,
    empty: {},
  })
  return { icons, ...rest }
}
