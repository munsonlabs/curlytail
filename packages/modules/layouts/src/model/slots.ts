import type { Breakpoint, LayoutDefinition, LayoutSlot, SlotOverride } from '@curlytail/core'
import { allSlots, clone, freeId } from '@curlytail/core/editing'
import type { EditedLayout, SizeField, SlotField } from '../types'
import { sectionOf } from './order'
import { variantOf } from './variants'

type Fields = Record<string, unknown>

const slotIn = (layout: LayoutDefinition, id: string): LayoutSlot | undefined => allSlots(layout).find((slot) => slot.id === id)

export function effectiveSlot(layout: LayoutDefinition, variant: string | undefined, id: string): LayoutSlot | undefined {
  const slot = slotIn(layout, id)
  return slot && { ...slot, ...(variantOf(layout, variant)?.overrides?.[id] as SlotOverride | undefined) }
}

export const isOverridden = (layout: LayoutDefinition, variant: string | undefined, id: string, field: SlotField): boolean =>
  (variantOf(layout, variant)?.overrides?.[id] as Fields | undefined)?.[field] !== undefined

export function setSlotField(layout: LayoutDefinition, variant: string | undefined, id: string, field: SlotField, value: unknown): LayoutDefinition {
  if (!slotIn(layout, id) || (variant && !variantOf(layout, variant))) return layout
  const next = clone(layout)
  const target = variantOf(next, variant)
  if (!target) {
    const slot = slotIn(next, id) as unknown as Fields
    if (value === undefined) delete slot[field]
    else slot[field] = value
    return next
  }
  const overrides = (target.overrides ??= {})
  const override = (overrides[id] ??= {}) as Fields
  if (value === undefined) delete override[field]
  else override[field] = value
  if (!Object.keys(override).length) delete overrides[id]
  if (!Object.keys(overrides).length) delete target.overrides
  return next
}

// Unset at one breakpoint, a slot takes its size from the one below.
export function setAt(
  layout: LayoutDefinition,
  variant: string | undefined,
  id: string,
  field: SizeField,
  breakpoint: Breakpoint,
  value: number | undefined,
): LayoutDefinition {
  const values = { ...effectiveSlot(layout, variant, id)?.[field] }
  if (value === undefined || Number.isNaN(value)) delete values[breakpoint]
  else values[breakpoint] = value
  return setSlotField(layout, variant, id, field, Object.keys(values).length ? values : undefined)
}

const takenIds = (layout: LayoutDefinition): Set<string> =>
  new Set([...allSlots(layout).map((slot) => slot.id), ...layout.sections.flatMap((section) => (section.id ? [section.id] : []))])

export const newSlot = (layout: LayoutDefinition): LayoutSlot => ({ id: freeId(takenIds(layout), 'slot'), span: { md: 6, lg: 4 }, fill: { take: 1 } })

export function addSlot(layout: LayoutDefinition, after?: string, section?: number): EditedLayout {
  const next = clone(layout)
  const slot = newSlot(next)
  if (!next.sections.length) next.sections.push({ slots: [] })
  const into = after ? sectionOf(next, after) : (section ?? next.sections.length - 1)
  const slots = next.sections[into]?.slots
  if (!slots) return { layout, id: '' }
  slots.splice(after ? slots.findIndex((each) => each.id === after) + 1 : slots.length, 0, slot)
  return { layout: next, id: slot.id }
}

// A layout needs a slot, so its last stays; a section left empty goes, and what variants said of the slot.
export function removeSlot(layout: LayoutDefinition, id: string): LayoutDefinition {
  if (!slotIn(layout, id) || allSlots(layout).length === 1) return layout
  const next = clone(layout)
  next.sections = next.sections
    .map((section) => ({ ...section, slots: section.slots.filter((slot) => slot.id !== id) }))
    .filter((section) => section.slots.length)
  for (const variant of next.variants ?? []) {
    if (variant.overrides) delete variant.overrides[id]
    if (variant.overrides && !Object.keys(variant.overrides).length) delete variant.overrides
    if (variant.order) variant.order = variant.order.filter((each) => each !== id)
  }
  return next
}

export function renameSlot(layout: LayoutDefinition, id: string, to: string): LayoutDefinition {
  if (!to || !slotIn(layout, id) || takenIds(layout).has(to)) return layout
  const next = clone(layout)
  slotIn(next, id)!.id = to
  for (const variant of next.variants ?? []) {
    if (variant.overrides?.[id]) {
      variant.overrides[to] = variant.overrides[id]
      delete variant.overrides[id]
    }
    if (variant.order) variant.order = variant.order.map((each) => (each === id ? to : each))
  }
  return next
}
