import { isStyleValue } from '../definitions/styles'
import type { Band, LayoutDefinition, LayoutSection, LayoutSlot, Placement, StyleValues } from '../types'

export const sectionsOf = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSection[] => layout.sections ?? []

export const allSlots = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSlot[] => sectionsOf(layout).flatMap((section) => section.slots)

export const BAND_PROPERTIES = ['background', 'color', 'padding', 'border-radius'] as const

export function bandStyle(style: StyleValues | undefined): StyleValues | undefined {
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
