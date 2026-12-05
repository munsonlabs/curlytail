import type { CommandGroup, CommandItem, KeyBindings } from '../../../../types/keys'

/** A command in a palette: `shortcut` names the shortcut whose keys (as rebound) it shows. */
export interface PaletteItem extends CommandItem {
  shortcut?: string
  kbds?: string[]
}

export interface PaletteGroup extends CommandGroup {
  id: string
  items: PaletteItem[]
}

export interface CommandPaletteProps {
  groups: PaletteGroup[]
  placeholder?: string
  bindings?: KeyBindings
}
