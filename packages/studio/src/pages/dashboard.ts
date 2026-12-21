import { plural } from '@curlytail/pegboard'
import type { Definition, IconSet, LayoutDefinition, LookOrigin, RetiredUse, TemplateUpdate, Templated, TokenValues } from '@curlytail/core'

export interface Overview {
  drafts: Definition[]
  vars: TokenValues
  icons: IconSet
  layouts: LayoutDefinition[]
  // The template's look as the library last took it, where it took one.
  lookTemplate?: LookOrigin
}

export const draftGroups = (drafts: readonly Definition[]) =>
  [
    { id: 'widgets', label: 'Widgets', items: drafts.filter((draft) => draft.kind !== 'component') },
    { id: 'components', label: 'Components', items: drafts.filter((draft) => draft.kind === 'component') },
  ].filter((group) => group.items.length)

// What's left to move off the blocks the kit has retired, by how many drafts, each use a line opening on its block.
export function retiredSummary(uses: readonly RetiredUse[]) {
  if (!uses.length) return undefined
  const drafts = new Set(uses.map((use) => use.id)).size
  return {
    label: drafts === 1 ? '1 uses a retired block' : `${drafts} use retired blocks`,
    lines: uses.map((use) => ({
      id: use.id,
      nodeId: use.nodeId,
      label: `${use.name}: ${use.block}`,
      description: use.replacement ? `Use ${use.replacement}` : 'Use another block',
    })),
  }
}

export const changedCount = (updates: ReadonlyMap<string, TemplateUpdate<Templated>>) => [...updates.values()].filter((update) => !update.gone).length

export const templateUpdatesLabel = (count: number) => (count ? plural(count, 'template update') : undefined)

// Kept while the studio's open, by client, so two studios on one page never share one.
const overviewsSeen = new WeakMap<object, Map<string, Overview>>()

export const overviewSeen = (client: object, library: string) => overviewsSeen.get(client)?.get(library)

export function rememberOverview(client: object, library: string, overview: Overview) {
  if (!overviewsSeen.has(client)) overviewsSeen.set(client, new Map())
  overviewsSeen.get(client)!.set(library, overview)
}
