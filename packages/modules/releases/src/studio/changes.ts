import type { Definition, LayoutDefinition } from '@curlytail/core'
import { withoutTemplate } from '@curlytail/core/editing'
import { withRequires } from '@curlytail/core/definitions'
import { iconsText, themeText } from '../look'

export interface Since {
  added: Definition[]
  changed: Definition[]
  removed: Definition[]
}

// As it's published: saying the features it uses, as what's live does, and nothing of the template it was copied from.
const asPublished = (widget: Definition) => JSON.stringify(withRequires(withoutTemplate(widget), 'definition'))

export function changesSince(drafts: readonly Definition[], live: readonly Definition[]): Since {
  const shipped = new Map(live.map((widget) => [widget.id, JSON.stringify(widget)]))
  return {
    added: drafts.filter((draft) => !shipped.has(draft.id)),
    changed: drafts.filter((draft) => shipped.has(draft.id) && shipped.get(draft.id) !== asPublished(draft)),
    removed: live.filter((widget) => !drafts.some((draft) => draft.id === widget.id)),
  }
}

export const nothingSince = (since: Since) => !since.added.length && !since.changed.length && !since.removed.length

type Kept = Definition | LayoutDefinition

const layoutAsPublished = (layout: LayoutDefinition) => withRequires(withoutTemplate(layout), 'layout')

const sameAsLive = (draft: Kept, live: Kept) =>
  'root' in draft ? asPublished(draft) === JSON.stringify(live) : JSON.stringify(layoutAsPublished(draft)) === JSON.stringify(live)

// What discarding a draft's changes puts back: its live version, or why there's nothing to.
export function discardable<Each extends Kept>(draft: Each | undefined, live: readonly Each[]): { live?: Each; why?: string } {
  const shipped = draft && live.find((each) => each.id === draft.id)
  if (!draft || !shipped) return { why: 'It was never made live' }
  return sameAsLive(draft, shipped) ? { why: 'Nothing’s changed since what’s live' } : { live: shipped }
}

export const themeChangedSince = (live: object | undefined, drafted: object | undefined) => themeText(drafted) !== themeText(live)

export const iconsChangedSince = (live: object | undefined, drafted: object | undefined) => iconsText(drafted) !== iconsText(live)

export const layoutsChangedSince = (live: readonly LayoutDefinition[], drafted: readonly LayoutDefinition[]) =>
  JSON.stringify(live) !== JSON.stringify(drafted.map(layoutAsPublished))
