import { useStored } from './useStored'
import type { KeyBindings } from '../types/keys'

const STORAGE_KEY = 'pegboard:shortcuts'
const MODIFIER_KEYS = ['Meta', 'Control', 'Shift', 'Alt', 'AltGraph', 'CapsLock', 'Fn', 'OS', 'Dead']

/** One set of bindings for each storage key, so every part of the page reads the same. */
const shared = new Map<string, KeyBindings>()

/**
 * The keys a person has given shortcuts in place of their own, kept in this browser: `rebound` (each shortcut's `id` to
 * its keys), `keysOf(shortcut)` (a `{ id, keys }`'s keys as they are now), `rebind(id, keys)`, `reset(id)`, `resetAll()`
 * and `isRebound(id)`. Only a shortcut with an `id` can be rebound. `useShortcuts`, `ShortcutsSheet` and
 * `CommandPalette` read the same set unless they're given another.
 * @param storageKey where in localStorage they're kept: one per editor, when a site has more than one.
 */
export function useKeyBindings(storageKey = STORAGE_KEY): KeyBindings {
  let bindings = shared.get(storageKey)
  if (!bindings) shared.set(storageKey, (bindings = makeBindings(storageKey)))
  return bindings
}

function makeBindings(storageKey: string): KeyBindings {
  const rebound = useStored<Record<string, string[]>>(storageKey, {})
  return {
    rebound,
    keysOf: ({ id, keys }) => (id && rebound.value[id]) || keys,
    isRebound: (id) => Boolean(id && rebound.value[id]),
    rebind(id, keys) {
      rebound.value = { ...rebound.value, [id]: keys }
    },
    reset(id) {
      const { [id]: _dropped, ...rest } = rebound.value
      rebound.value = rest
    },
    resetAll() {
      rebound.value = {}
    },
  }
}

/**
 * The keys a key press is, written as `matches` takes them (`['shift', 'meta', 'z']`), or undefined while only a
 * modifier is held. Ctrl is written `meta`, as `matches` hears either. Shift is left out beside a symbol, whose key may
 * need it (`?`), and a letter or digit is read by its place on the keyboard while Alt is held (on a Mac, ⌥Z is `Ω`).
 */
export function keysFromEvent(event: KeyboardEvent): string[] | undefined {
  const main = mainKey(event)
  if (!main) return undefined
  const symbol = main.length === 1 && !/^[a-z0-9]$/.test(main)
  const keys: string[] = []
  if (event.shiftKey && !symbol) keys.push('shift')
  if (event.altKey) keys.push('alt')
  if (event.metaKey || event.ctrlKey) keys.push('meta')
  return [...keys, main]
}

function mainKey(event: KeyboardEvent): string | undefined {
  if (MODIFIER_KEYS.includes(event.key)) return undefined
  const digit = /^Digit([0-9])$/.exec(event.code ?? '')
  if (digit) return digit[1]
  const letter = /^Key([A-Z])$/.exec(event.code ?? '')
  if (letter && event.altKey) return letter[1].toLowerCase()
  if (event.key === ' ') return 'space'
  return event.key.toLowerCase()
}

/** Whether two sets of keys are the same combination, whatever their order, Ctrl as `meta`. */
export function sameKeys(first: string[], second: string[]): boolean {
  const written = (keys: string[]) =>
    keys
      .map((key) => key.toLowerCase())
      .map((key) => (key === 'ctrl' ? 'meta' : key))
      .sort()
      .join('+')
  return written(first) === written(second)
}

/**
 * The shortcut, other than the one `id` names, that already has `keys`, if any.
 * @param shortcuts each with its keys as they are now.
 */
export function clashWith<Shortcut extends { id?: string; keys: string[] }>(
  keys: string[],
  shortcuts: Shortcut[],
  id: string | undefined,
): Shortcut | undefined {
  return shortcuts.find((shortcut) => shortcut.id !== id && sameKeys(shortcut.keys, keys))
}
