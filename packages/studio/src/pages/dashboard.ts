import type { Definition, IconSet, RetiredUse, TemplateUpdate, TokenValues } from '@curlytail/core'
import { templateUpdate } from '@curlytail/core/editing'
import type { DraftStatus } from '@curlytail/editor'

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

// What the app's template, as this build has it, has changed of each draft copied from it, by the draft's id.
export function templateUpdates(drafts: readonly Definition[], template: readonly Definition[]): Map<string, TemplateUpdate> {
  const updates = new Map<string, TemplateUpdate>()
  for (const draft of drafts) {
    const update = templateUpdate(draft, template)
    if (update) updates.set(draft.id, update)
  }
  return updates
}

export const templateStatus = (update: TemplateUpdate | undefined): DraftStatus | undefined =>
  update && (update.gone ? { label: 'No longer in the template', color: 'neutral' } : { label: 'Template updated', color: 'info' })

export function templateUpdatesLabel(updates: ReadonlyMap<string, TemplateUpdate>) {
  const changed = [...updates.values()].filter((update) => !update.gone).length
  return changed ? `${changed} template update${changed === 1 ? '' : 's'}` : undefined
}

// Kept while the studio's open, by client, so two studios on one page never share one.
const overviewsSeen = new WeakMap<object, Map<string, Overview>>()

export const overviewSeen = (client: object, library: string) => overviewsSeen.get(client)?.get(library)

export function rememberOverview(client: object, library: string, overview: Overview) {
  if (!overviewsSeen.has(client)) overviewsSeen.set(client, new Map())
  overviewsSeen.get(client)!.set(library, overview)
}
