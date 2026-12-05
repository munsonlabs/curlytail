import type { Ref } from 'vue'

/**
 * An editor's keyboard shortcut, as `useShortcuts` hears it: `keys` as `BaseKbd` writes them (`['meta', 'z']`), `also`
 * more combinations that do the same. One with an `id` can be given other keys by the person.
 */
export interface Shortcut {
  keys: string[]
  also?: string[][]
  run: (event: KeyboardEvent) => unknown
  id?: string
  whileTyping?: boolean
  when?: () => boolean
  label?: string
  group?: string
}

/** A shortcut as `ShortcutsSheet` lists it. */
export interface ShortcutItem {
  keys: string[]
  label: string
  id?: string
}

export interface ShortcutGroup {
  label: string
  items: ShortcutItem[]
}

/** The keys a person has given shortcuts in place of their own, kept in this browser: `useKeyBindings`'. */
export interface KeyBindings {
  rebound: Ref<Record<string, string[]>>
  keysOf: (shortcut: { id?: string; keys: string[] }) => string[]
  isRebound: (id: string | undefined) => boolean
  rebind: (id: string, keys: string[]) => void
  reset: (id: string) => void
  resetAll: () => void
}

/** A menu item a command runs from: `closeThenRun` waits for its menu to close before `onSelect`. */
export interface CommandItem {
  onSelect?: (event?: Event) => unknown
  [key: string]: unknown
}

export interface CommandGroup {
  items: CommandItem[]
  [key: string]: unknown
}
