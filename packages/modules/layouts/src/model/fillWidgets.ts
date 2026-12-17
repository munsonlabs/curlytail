import type { Definition, FillWidget, LayoutSlot, SlotFill } from '@curlytail/core'
import type { FillEntry } from '../types'

export const fillWidgetsOf = (slot: Pick<LayoutSlot, 'fill'> | undefined): FillWidget[] => slot?.fill?.widgets ?? []

function withWidgets(fill: SlotFill | undefined, widgets: FillWidget[]): SlotFill | undefined {
  const { widgets: _, ...rest } = fill ?? {}
  const next = widgets.length ? { ...rest, widgets } : rest
  return Object.keys(next).length ? next : undefined
}

export function addFillWidget(fill: SlotFill | undefined, entry: FillEntry): SlotFill | undefined {
  if (entry === 'any') return withWidgets(fill, [])
  const others = (fill?.widgets ?? []).filter((each) => each.widget !== entry.widget)
  return withWidgets(fill, [...others, { widget: entry.widget, ...(entry.variant && { variant: entry.variant }) }])
}

// Only is of a variant, its rule taking the items: an entry with none stays as it is.
export function setFillOnly(fill: SlotFill | undefined, widget: string, only: boolean): SlotFill | undefined {
  const widgets = (fill?.widgets ?? []).map((entry) => {
    if (entry.widget !== widget || !entry.variant) return entry
    const { only: _, ...rest } = entry
    return only ? { ...rest, only: true } : rest
  })
  return withWidgets(fill, widgets)
}

export const removeFillWidget = (fill: SlotFill | undefined, widget: string): SlotFill | undefined =>
  withWidgets(
    fill,
    (fill?.widgets ?? []).filter((each) => each.widget !== widget),
  )

export function fillWidgetLabel(entry: FillWidget, definitions: readonly Pick<Definition, 'id' | 'name'>[]): string {
  const name = definitions.find((each) => each.id === entry.widget)?.name ?? entry.widget
  return entry.variant ? `${name} · ${entry.variant}` : name
}
