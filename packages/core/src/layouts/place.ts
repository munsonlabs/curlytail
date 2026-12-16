import { allHold, dataReader, hasTest, ifHolds, matchDefinition } from '../definitions/match'
import type { FillWidget, ItemReader, LayoutDefinition, LayoutSlot, Placement, PlaceOptions, PlacingWidget, SlotFill, Test } from '../types'
import { sectionsOf } from './sections'

type Part<Item> = Pick<Placement<Item>, 'items' | 'part' | 'full'>

export const idOf = (item: unknown): unknown => (typeof item === 'object' && item !== null ? (item as { id?: unknown }).id : undefined)

export const widgetOf = (item: unknown, definitions: readonly PlacingWidget[]): string | undefined => matchDefinition(item, definitions)?.id

export const hasFullWidths = (layout: Pick<LayoutDefinition, 'widths'> | undefined): boolean => Object.values(layout?.widths ?? {}).includes('full')

// A variant picked by width says nothing of an item, so it has no rule here.
export const variantRule = (entry: FillWidget, definitions: readonly PlacingWidget[]): Test | undefined =>
  definitions.find((definition) => definition.id === entry.widget)?.variants?.find((variant) => variant.id === entry.variant)?.when?.if

export function suitsVariant(item: unknown, entry: FillWidget, definitions: readonly PlacingWidget[], readItem: ItemReader = dataReader): boolean {
  const rule = variantRule(entry, definitions)
  return hasTest(rule) && ifHolds(rule, readItem(item))
}

export function drawnByFill(fill: SlotFill | undefined, definitions: readonly PlacingWidget[], readItem: ItemReader = dataReader) {
  return (item: unknown): boolean => {
    if (!fill?.widgets?.length) return true
    const widget = widgetOf(item, definitions)
    return fill.widgets.some((entry) => entry.widget === widget && (!entry.only || suitsVariant(item, entry, definitions, readItem)))
  }
}

export function variantIn(slot: LayoutSlot, item: unknown, definitions: readonly PlacingWidget[]): string | undefined {
  const widget = widgetOf(item, definitions)
  return slot.fill?.widgets?.find((entry) => entry.widget === widget && entry.variant)?.variant ?? slot.variant
}

// A full-width item is taken on top of what the slot takes, so the slot still gets as many of the rest. In order, a
// slot stops at the first item it doesn't take.
function takenBy<Item>(
  slot: LayoutSlot,
  left: readonly Item[],
  takes: (item: Item) => boolean,
  isFull: (item: Item) => boolean,
  inOrder: boolean,
): Item[] {
  const wanted = slot.fill?.take ?? 1
  const taken: Item[] = []
  let counted = 0
  for (const item of left) {
    if (counted >= wanted) break
    if (!takes(item)) {
      if (inOrder) break
      continue
    }
    taken.push(item)
    if (!isFull(item)) counted++
  }
  return taken
}

function splitAround<Item>(items: Item[], isFull: (item: Item) => boolean): Part<Item>[] {
  if (!items.some(isFull)) return [{ items }]
  const parts: Part<Item>[] = []
  for (const item of items) {
    const last = parts.at(-1)
    if (isFull(item)) parts.push({ items: [item], full: true })
    else if (last && !last.full) last.items.push(item)
    else parts.push({ items: [item] })
  }
  return parts.map((part, index) => ({ ...part, part: index }))
}

// Each item goes once: what a slot takes is gone for every slot after it.
export function placeItems<Item>(
  layout: Pick<LayoutDefinition, 'sections' | 'widths'>,
  items: readonly Item[],
  { showEmpty = false, definitions = [], readItem = dataReader }: PlaceOptions = {},
): Placement<Item>[] {
  const left = [...items]
  const fullWidths = hasFullWidths(layout)
  const isFull = (item: Item) => fullWidths && layout.widths?.[widgetOf(item, definitions) ?? ''] === 'full'
  const takes = (fill: SlotFill | undefined) => {
    const drawn = drawnByFill(fill, definitions, readItem)
    return (item: Item) => allHold(fill?.where, dataReader(item)) && drawn(item)
  }
  const take = (slot: LayoutSlot, inOrder: boolean): Item[] => {
    const taken =
      slot.pin !== undefined ? left.filter((item) => idOf(item) === slot.pin).slice(0, 1) : takenBy(slot, left, takes(slot.fill), isFull, inOrder)
    for (const item of taken) left.splice(left.indexOf(item), 1)
    return taken
  }
  // A repeating section takes the items in order, so an item appended later is placed after every one placed before it.
  const placements = (slot: LayoutSlot, where: { section: number; pass?: number }): Placement<Item>[] =>
    splitAround(take(slot, where.pass !== undefined), isFull).map((part) => ({ slot, ...part, ...where }))

  const placed: Placement<Item>[] = []
  sectionsOf(layout).forEach((section, index) => {
    if (!section.repeat) {
      for (const slot of section.slots) placed.push(...placements(slot, { section: index }).filter((one) => one.items.length || showEmpty))
      return
    }
    const times = section.repeat === true ? Infinity : section.repeat
    for (let pass = 0; section.slots.length && pass < times; pass++) {
      const round = section.slots.flatMap((slot) => placements(slot, { section: index, pass }))
      placed.push(...round.filter((one) => one.items.length || (pass === 0 && showEmpty)))
      if (!round.some((one) => one.items.length)) break
    }
  })
  return placed
}
