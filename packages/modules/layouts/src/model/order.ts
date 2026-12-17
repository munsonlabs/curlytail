import type { LayoutDefinition } from '@curlytail/core'
import { clone, sectionsOf } from '@curlytail/core/editing'
import { variantOf } from './variants'

export const sectionOf = (layout: LayoutDefinition, id: string): number =>
  sectionsOf(layout).findIndex((section) => section.slots.some((slot) => slot.id === id))

export function orderIn(layout: LayoutDefinition, variant: string | undefined, section: number): string[] {
  const rank = new Map((variantOf(layout, variant)?.order ?? []).map((id, at) => [id, at]))
  return (sectionsOf(layout)[section]?.slots ?? []).map((slot) => slot.id).sort((a, b) => (rank.get(a) ?? Infinity) - (rank.get(b) ?? Infinity))
}

export function moveSlot(layout: LayoutDefinition, variant: string | undefined, id: string, index: number): LayoutDefinition {
  const section = sectionOf(layout, id)
  if (section < 0 || (variant && !variantOf(layout, variant))) return layout
  const ids = orderIn(layout, variant, section).filter((each) => each !== id)
  ids.splice(Math.max(0, Math.min(index, ids.length)), 0, id)
  const next = clone(layout)
  const target = variantOf(next, variant)
  if (target) target.order = sectionsOf(next).flatMap((_, at) => (at === section ? ids : orderIn(layout, variant, at)))
  else next.sections[section]!.slots = ids.map((each) => next.sections[section]!.slots.find((slot) => slot.id === each)!)
  return next
}

// Going round, a pinned item would be gone after the first pass: the slot takes the next.
export function moveToSection(layout: LayoutDefinition, id: string, to: number): LayoutDefinition {
  const from = sectionOf(layout, id)
  if (from < 0 || from === to || !layout.sections[to]) return layout
  const next = clone(layout)
  const slots = next.sections[from]!.slots
  const [slot] = slots.splice(
    slots.findIndex((each) => each.id === id),
    1,
  )
  if (next.sections[to]!.repeat && slot!.pin !== undefined) {
    delete slot!.pin
    slot!.fill = { take: 1 }
  }
  next.sections[to]!.slots.push(slot!)
  next.sections = next.sections.filter((section) => section.slots.length)
  return next
}

export function moveSection(layout: LayoutDefinition, section: number, by: number): LayoutDefinition {
  const to = section + by
  if (!layout.sections[section] || to < 0 || to >= layout.sections.length) return layout
  const next = clone(layout)
  ;[next.sections[section], next.sections[to]] = [next.sections[to]!, next.sections[section]!]
  return next
}
