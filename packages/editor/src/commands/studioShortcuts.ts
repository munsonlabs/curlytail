import type { Shortcut, ShortcutGroup } from '@curlytail/pegboard'
import { shortcutGroups, undoControls } from '@curlytail/pegboard'
import type { StudioState } from '../types'

// Listed with the zoom's keys, but no key runs it: the canvas pans itself while Space is held.
const PAN = { keys: ['space'], label: 'Hold and drag to pan the canvas', group: 'View' }

export function studioShortcuts(studio: StudioState): Shortcut[] {
  const history = undoControls({ undo: studio.undo, redo: studio.redo, canUndo: () => studio.canUndo, canRedo: () => studio.canRedo })
  return [
    ...studio.zoomShortcuts,
    ...studio.docks.panelList.value
      .filter((panel) => panel.key)
      .map((panel) => ({ keys: [panel.key!], run: () => studio.togglePanel(panel.id), group: 'Panels', label: panel.label })),
    { keys: ['v'], run: () => (studio.pointer = 'select'), group: 'Canvas', label: 'Select: a click picks what’s under it' },
    { keys: ['h'], run: () => (studio.pointer = 'try'), group: 'Canvas', label: 'Try: a tap does what it would for a reader' },
    ...history.shortcuts,
    { keys: ['meta', 'k'], run: () => (studio.open.palette = !studio.open.palette), whileTyping: true, group: 'Everything', label: 'Every command' },
    { keys: ['?'], run: () => (studio.open.shortcuts = !studio.open.shortcuts), group: 'Everything', label: 'These shortcuts' },
  ]
}

export const shortcutSheet = (studio: StudioState): ShortcutGroup[] =>
  [...studio.fromPlugins('shortcuts'), ...shortcutGroups([...studioShortcuts(studio), PAN])].filter((group) => group.items.length)
