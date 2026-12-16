import { matchProblems } from '../../definitions/validate/conditions'
import type { LayoutSlot, SlotOverride } from '../../types'
import { BREAKPOINTS } from '../screens'

const isWidgetEntry = (entry: unknown): boolean => {
  if (typeof entry !== 'object' || entry === null) return false
  const { widget, variant, only } = entry as Record<string, unknown>
  if (typeof widget !== 'string' || !widget) return false
  if (variant !== undefined && typeof variant !== 'string') return false
  // Only is of a variant: without one there's no rule to take items by.
  return only === undefined || (only === true && typeof variant === 'string')
}

const FILL_WIDGETS =
  'Fill widgets is a list of { widget, variant, only }: the widgets whose items it takes, a variant each to draw them in, and only: true to take just the items that variant suits'

function spanProblems(span: SlotOverride['span'], columns: number): string[] {
  return Object.entries(span ?? {}).flatMap(([breakpoint, value]) => {
    if (!(BREAKPOINTS as readonly string[]).includes(breakpoint))
      return [`Unknown breakpoint "${breakpoint}" (it's sm, md or lg: a phone, a tablet, a desktop)`]
    return Number.isInteger(value) && value >= 1 && value <= columns ? [] : [`Span at ${breakpoint} must be 1 to ${columns}`]
  })
}

const rowsProblems = (rows: SlotOverride['rows']): string[] =>
  Object.entries(rows ?? {}).flatMap(([breakpoint, value]) =>
    Number.isInteger(value) && value >= 1 ? [] : [`Rows at ${breakpoint} must be 1 or more`],
  )

function fillProblems(fill: SlotOverride['fill']): string[] {
  if (fill === undefined) return []
  const problems = matchProblems({ match: fill.where }).map((problem) => `Fill: ${problem.message}`)
  if (fill.take !== undefined && !(Number.isInteger(fill.take) && fill.take >= 1)) problems.push('Fill takes 1 or more items')
  if (fill.widgets !== undefined && !(Array.isArray(fill.widgets) && fill.widgets.every(isWidgetEntry))) problems.push(FILL_WIDGETS)
  return problems
}

function widgetProblems(slot: SlotOverride, widgets: ReadonlySet<string> | undefined): string[] {
  if (!widgets) return []
  const named = [slot.widget, ...(Array.isArray(slot.fill?.widgets) ? slot.fill.widgets.map((entry) => entry?.widget) : [])]
  return named.filter((id): id is string => typeof id === 'string' && !!id && !widgets.has(id)).map((id) => `Unknown widget "${id}"`)
}

export const slotProblems = (slot: SlotOverride | LayoutSlot, columns: number, widgets?: ReadonlySet<string>): string[] => [
  ...spanProblems(slot.span, columns),
  ...rowsProblems(slot.rows),
  ...fillProblems(slot.fill),
  ...widgetProblems(slot, widgets),
]
