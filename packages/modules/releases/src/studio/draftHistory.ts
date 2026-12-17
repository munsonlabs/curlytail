import type { Definition } from '@curlytail/core'

interface Drafted {
  drafts: readonly unknown[]
  theme?: unknown
  layouts?: unknown
}

const nameOf = (widget: Definition) => widget.name ?? widget.id

// How a snapshot differs from the drafts now: what restoring it brings back, takes away and changes.
export function snapshotChanges(snapshot: Drafted, now: Drafted) {
  const byId = (list: readonly unknown[]) => new Map((list as Definition[]).map((widget) => [widget.id, widget]))
  const then = byId(snapshot.drafts)
  const current = byId(now.drafts)
  return {
    added: [...then.values()].filter((widget) => !current.has(widget.id)).map(nameOf),
    removed: [...current.values()].filter((widget) => !then.has(widget.id)).map(nameOf),
    changed: [...then.values()]
      .filter((widget) => current.has(widget.id) && JSON.stringify(widget) !== JSON.stringify(current.get(widget.id)))
      .map(nameOf),
    theme: JSON.stringify(snapshot.theme ?? {}) !== JSON.stringify(now.theme ?? {}),
    layouts: JSON.stringify(snapshot.layouts ?? null) !== JSON.stringify(now.layouts ?? null),
  }
}

// "Restoring brings back Quote; takes away Hero; 3 widgets as they were; the theme as it was."
export function describeChanges({ added, removed, changed, theme, layouts }: ReturnType<typeof snapshotChanges>): string {
  const list = (names: string[]) => (names.length > 3 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', '))
  const parts = [
    added.length && `brings back ${list(added)}`,
    removed.length && `takes away ${list(removed)}`,
    changed.length && (changed.length === 1 ? `${changed[0]} as it was` : `${changed.length} widgets as they were`),
    theme && 'the theme as it was',
    layouts && 'the layouts as they were',
  ].filter(Boolean)
  return parts.length ? `Restoring ${parts.join('; ')}.` : 'The same as the drafts now.'
}
