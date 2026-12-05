import type { CommandGroup } from '../types/keys'

/**
 * Commands that run once their menu has closed, not as it closes. Closing hands focus back to the page, which an open
 * popover takes as focus moving away (and closes): so the command waits until the menu is gone. `wrap(groups)` makes
 * each item's `onSelect` close first; `closed(event)` is the menu's close-autofocus handler, which runs it.
 */
export function closeThenRun(close: () => void) {
  let waiting: (() => unknown) | undefined
  const later = (run: (() => unknown) | undefined) => () => {
    waiting = run
    close()
  }
  return {
    wrap: <Group extends CommandGroup>(groups: Group[]): Group[] =>
      groups.map((group) => ({ ...group, items: group.items.map((item) => ({ ...item, onSelect: later(item.onSelect) })) })),
    closed(event?: Event) {
      event?.preventDefault()
      const run = waiting
      waiting = undefined
      run?.()
    },
  }
}
