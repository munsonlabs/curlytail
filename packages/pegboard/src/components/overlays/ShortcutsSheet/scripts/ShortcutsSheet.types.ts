import type { KeyBindings, ShortcutGroup } from '../../../../types/keys'

/** Classes for `ShortcutsSheet`'s parts, by their `data-slot`s. */
export interface ShortcutsSheetUi {
  content?: string
  body?: string
  group?: string
  groupLabel?: string
  item?: string
  itemLabel?: string
  itemKeys?: string
  record?: string
}

export interface ShortcutsSheetProps {
  groups: ShortcutGroup[]
  title?: string
  rebindable?: boolean
  bindings?: KeyBindings
  ui?: ShortcutsSheetUi
}
