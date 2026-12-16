import { allHold } from '../definitions/match'
import type { ValueReader } from '../definitions/match'
import { shadowedBy } from '../definitions/shadowed'
import type { LayoutDefinition } from '../types'

export const layoutMatches = (layout: Pick<LayoutDefinition, 'match'>, read: ValueReader): boolean => allHold(layout.match, read)

// As a widget is picked for an item, first match wins: one with no match takes every page, so it goes last.
export const pickLayout = <Layout extends Pick<LayoutDefinition, 'match'>>(
  layouts: readonly Layout[] | undefined,
  read: ValueReader,
): Layout | undefined => (layouts ?? []).find((layout) => layoutMatches(layout, read))

export const shadowedLayouts = (layouts: readonly LayoutDefinition[] | undefined): Map<string, LayoutDefinition> => shadowedBy(layouts ?? [])
