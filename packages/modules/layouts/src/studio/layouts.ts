import type { LayoutDefinition } from '@curlytail/core'
import { describeTest } from '@curlytail/editor'

export const usedWhen = (layout: Pick<LayoutDefinition, 'match'>): string =>
  layout.match?.length ? `When ${layout.match.map(describeTest).join(' and ')}` : 'Any page no layout before it takes'

// Earlier is tried first; as they were where there's nowhere to go.
export function moved<Item>(layouts: readonly Item[], at: number, by: number): readonly Item[] {
  const to = at + by
  if (to < 0 || to >= layouts.length) return layouts
  const next = [...layouts]
  ;[next[at], next[to]] = [next[to]!, next[at]!]
  return next
}

// A lead and the rest, to start: changed in the editor.
export const newLayout = (id: string, name: string): LayoutDefinition => ({
  version: 1,
  id,
  kind: 'layout',
  name: name || id,
  columns: 12,
  sections: [
    { slots: [{ id: 'lead', span: { md: 12, lg: 8 }, fill: { take: 1 } }] },
    { repeat: true, slots: [{ id: 'card', span: { md: 6, lg: 4 }, fill: { take: 1 } }] },
  ],
})
