import type { Definition, IconSet, TokenValues } from '@curlytail/core'

export interface Overview {
  drafts: Definition[]
  vars: TokenValues
  icons: IconSet
}

export const draftGroups = (drafts: readonly Definition[]) =>
  [
    { id: 'widgets', label: 'Widgets', items: drafts.filter((draft) => draft.kind !== 'component') },
    { id: 'components', label: 'Components', items: drafts.filter((draft) => draft.kind === 'component') },
  ].filter((group) => group.items.length)

// Kept while the studio's open, by client, so two studios on one page never share one.
const overviewsSeen = new WeakMap<object, Map<string, Overview>>()

export const overviewSeen = (client: object, library: string) => overviewsSeen.get(client)?.get(library)

export function rememberOverview(client: object, library: string, overview: Overview) {
  if (!overviewsSeen.has(client)) overviewsSeen.set(client, new Map())
  overviewsSeen.get(client)!.set(library, overview)
}
