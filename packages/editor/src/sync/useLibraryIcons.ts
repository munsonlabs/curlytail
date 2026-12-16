import type { IconSet } from '@curlytail/core'
import { useSynced } from '@curlytail/pegboard'
import type { SyncClient, SyncOptions } from '../types'

export function useLibraryIcons(
  client: Pick<SyncClient, 'icons' | 'saveIcons'>,
  library: string,
  { delay }: Omit<SyncOptions<IconSet>, 'seed'> = {},
) {
  const { value: icons, ...rest } = useSynced<IconSet>({
    load: async () => (await client.icons(library)) as IconSet,
    save: (value) => client.saveIcons(library, value as Record<string, unknown>),
    delay,
    empty: {},
  })
  return { icons, ...rest }
}
