import { toValue, type MaybeRefOrGetter } from 'vue'
import { useEventListener } from '@vueuse/core'
import { escapeClosesALayer } from '../utils/dismiss'
import { isTyping } from '../utils/isTyping'
import { heardWithin, useContainedRoot } from './useContainedRoot'
import { useKeyBindings } from './useKeyBindings'
import type { ScriptDocs } from '../types/docs'
import type { KeyBindings, Shortcut, ShortcutGroup, ShortcutItem } from '../types/keys'

const MODIFIERS = ['meta', 'ctrl', 'shift', 'alt']
const NAMED: Record<string, string> = {
  space: ' ',
  plus: '+',
  minus: '-',
  escape: 'escape',
  enter: 'enter',
  backspace: 'backspace',
  delete: 'delete',
}

/**
 * Whether `event` is the key combination `keys`, written as `BaseKbd` takes them: `['meta', 'z']`, `['shift', 'meta',
 * 'z']`, `['?']`. `meta` is ⌘ on a Mac and Ctrl elsewhere, as people press it. Shift has to match for a letter or a digit
 * (⌘Z isn't ⇧⌘Z), not for a symbol, whose key may need it (`?`). With Alt held, a letter is found by its key's place too
 * (on a Mac, ⌥Z is `Ω`).
 */
export function matches(event: KeyboardEvent, keys: string[]): boolean {
  const wanted = keys.map((key) => key.toLowerCase())
  const main = wanted.find((key) => !MODIFIERS.includes(key))
  if (!main) return false
  const mod = wanted.includes('meta') || wanted.includes('ctrl')
  if (mod !== (event.metaKey || event.ctrlKey)) return false
  if (wanted.includes('alt') !== event.altKey) return false
  const key = event.key.toLowerCase()
  const plain = /^[a-z0-9]$/.test(main)
  if (plain && wanted.includes('shift') !== event.shiftKey) return false
  if (!plain && wanted.includes('shift') && !event.shiftKey) return false
  const name = NAMED[main] ?? main
  if (key === name) return true
  // A digit by its place on the keyboard too: with Shift held, 1 is `!` as a key, but still Digit1.
  if (/^[0-9]$/.test(main)) return event.code === `Digit${main}`
  return event.altKey && /^[a-z]$/.test(main) && event.code === `Key${main.toUpperCase()}`
}

const isOneKey = (keys: string[]): boolean => !keys.some((key) => ['meta', 'ctrl', 'alt'].includes(key.toLowerCase()))

// A menu or a list finds an item by its letters, and a dialog's keys are its own, so a one-key shortcut waits outside them.
const inALayer = (event: Event): boolean => !!(event.target as Element | null)?.closest?.('[role="menu"], [role="listbox"], [role="dialog"]')

/** An editor's keyboard shortcuts, heard on the window: each `{ keys, also?, run, id?, whileTyping?, when? }`. */
export function useShortcuts(shortcuts: MaybeRefOrGetter<Shortcut[]>, { bindings = useKeyBindings() }: { bindings?: KeyBindings } = {}): void {
  const combinations = (shortcut: Shortcut) =>
    bindings.isRebound(shortcut.id) ? [bindings.keysOf(shortcut)] : [shortcut.keys, ...(shortcut.also ?? [])]
  const root = useContainedRoot()
  useEventListener(globalThis.window, 'keydown', (event) => {
    // A key a part has handled already, a menu item's Enter or a gradient stop's Delete, is no shortcut's.
    if (event.defaultPrevented || !heardWithin(root, event)) return
    if (event.key === 'Escape' && escapeClosesALayer()) return
    const typing = isTyping(event)
    // Escape is the layers' own business above: only a layer that stays open leaves it to the editor.
    const layer = event.key !== 'Escape' && inALayer(event)
    const pressed = (each: Shortcut) => (keys: string[]) => matches(event, keys) && (!layer || each.whileTyping || !isOneKey(keys))
    const shortcut = toValue(shortcuts).find(
      (each) => (!typing || each.whileTyping) && (each.when?.() ?? true) && combinations(each).some(pressed(each)),
    )
    if (!shortcut) return
    event.preventDefault()
    shortcut.run(event)
  })
}

/**
 * Shortcuts as `ShortcutsSheet` lists them: by their `group`, in the order each group first appears, each with its
 * `label` (and its `id`, if it has one). Those without a label aren't listed.
 */
export function shortcutGroups(shortcuts: Pick<Shortcut, 'keys' | 'label' | 'group' | 'id'>[]): ShortcutGroup[] {
  const groups = new Map<string, ShortcutGroup>()
  for (const { keys, label, id, group = 'Everything' } of shortcuts) {
    if (!label) continue
    if (!groups.has(group)) groups.set(group, { label: group, items: [] })
    const item: ShortcutItem = id ? { id, keys, label } : { keys, label }
    groups.get(group)?.items.push(item)
  }
  return [...groups.values()]
}

export const docs: ScriptDocs = {
  useShortcuts: {
    howItWorks: [
      'One `keydown` listener on the window (VueUse’s `useEventListener`, removed with the component).',
      'For each press it goes down the list and takes the first shortcut whose `keys` (or any of `also`) `matches` the event, and whose `when()` isn’t false.',
      '`matches` reads `meta` as ⌘ or Ctrl. Shift must match exactly for a letter or digit (⌘Z isn’t ⇧⌘Z), but not for a symbol, whose key may need Shift to type (`?`). A digit is also found by its key’s place (`Digit1`), since ⇧1 types `!`.',
      'While you’re typing in a field (`isTyping`), only shortcuts marked `whileTyping` run, so ⌘Z in a field undoes the typing, not the editor.',
      'In an open menu, list or dialog, a key with no ⌘, Ctrl or Alt is left to it (a menu finds an item by its letter), unless the shortcut is marked `whileTyping`.',
      'A key a part has already handled (`defaultPrevented`) runs no shortcut.',
      'Escape is left alone while a menu, popover, select or dialog that closes on it is open (`escapeClosesALayer`): it closes that alone, and the editor’s own Escape (deselecting, say) waits for the next press.',
      'A match stops the browser’s own handling (`preventDefault`) and runs. `shortcutGroups` just regroups the same list by `group` for the sheet.',
      'The list can change (a ref, or a getter). One with an `id` can be given other keys by the person (`ShortcutsSheet` with `rebindable`), and is heard on those instead, `also` with them: `bindings` says which, the page’s own `useKeyBindings()` unless it’s given another.',
      'Inside a `contained` `BaseApp`, only keys pressed while focus is in it are heard.',
    ],
    tryIt:
      'Press ⌘Z or ⇧⌘Z here, and ? for the sheet. In the field, ⌘Z undoes the typing. In the sheet, pick Undo’s keys and press others: the tooltip and ⌘Z follow.',
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { useShortcuts } from '@curlytail/pegboard'

const saved = ref(0)
useShortcuts([{ id: 'save', keys: ['meta', 's'], label: 'Save', run: () => saved.value++ }])
</script>

<template>
  <p>Press ⌘S: saved {{ saved }} times.</p>
</template>`,
  },
}
