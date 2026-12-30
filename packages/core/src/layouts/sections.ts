import { isStyleValue } from '../definitions/styles'
import type { Band, Breakpoint, LayoutDefinition, LayoutSection, LayoutSlot, Placement, SlotOverride, StyleValues } from '../types'
import { atBreakpoint } from './screens'

export const sectionsOf = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSection[] => layout.sections ?? []

export const allSlots = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSlot[] => sectionsOf(layout).flatMap((section) => section.slots)

// The widgets a slot names: the one it pins, and those its fill picks between. Read loosely, as a file's may be anything.
export function widgetsOfSlot(slot: Pick<SlotOverride, 'widget' | 'fill'>): string[] {
  const filled = Array.isArray(slot.fill?.widgets) ? slot.fill.widgets.map((entry) => entry?.widget) : []
  return [slot.widget, ...filled].filter((id): id is string => typeof id === 'string' && !!id)
}

export const widgetsNamedIn = (layout: Pick<LayoutDefinition, 'sections'>): string[] => [...new Set(allSlots(layout).flatMap(widgetsOfSlot))]

export const BAND_PROPERTIES = ['background', 'color', 'padding', 'border-radius'] as const

function bandStyle(style: StyleValues | undefined): StyleValues | undefined {
  const kept: StyleValues = {}
  for (const property of BAND_PROPERTIES) {
    const value = style?.[property]
    if (isStyleValue(value)) kept[property] = value
  }
  return Object.keys(kept).length ? kept : undefined
}

export function bandsOf<Item>(placed: readonly Placement<Item>[], sections: readonly LayoutSection[]): Band<Item>[] {
  const bands: Band<Item>[] = []
  for (const cell of placed) {
    const last = bands.at(-1)
    if (last && last.section === cell.section && last.pass === cell.pass) last.cells.push(cell)
    else bands.push({ section: cell.section, pass: cell.pass, style: bandStyle(sections[cell.section]?.style), cells: [cell] })
  }
  return bands
}

// Its slots fit in one row of the grid at this breakpoint, a slot with no span taking the whole row.
function sideBySide(section: LayoutSection, columns: number, breakpoint: Breakpoint): boolean {
  const spans = section.slots.map((slot) => Math.min(atBreakpoint(slot.span, breakpoint, columns) ?? columns, columns))
  return spans.reduce((sum, span) => sum + span, 0) <= columns
}

// A section that stacks, where its slots sit side by side, is drawn as columns: each slot's items from every pass in one
// cell, as its first pass's.
export function stackedOf<Item>(
  placed: readonly Placement<Item>[],
  layout: Pick<LayoutDefinition, 'sections' | 'columns'>,
  breakpoint: Breakpoint,
): Placement<Item>[] {
  const stacks = sectionsOf(layout).map((section) => !!section.stack && sideBySide(section, layout.columns ?? 12, breakpoint))
  const drawn: Placement<Item>[] = []
  for (const cell of placed) {
    if (!stacks[cell.section]) {
      drawn.push(cell)
      continue
    }
    const column = drawn.find((one) => one.section === cell.section && one.slot.id === cell.slot.id)
    if (column) column.items.push(...cell.items)
    else drawn.push({ slot: cell.slot, section: cell.section, pass: 0, items: [...cell.items] })
  }
  return drawn
}
