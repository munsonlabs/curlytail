import type { Shortcut, ShortcutGroup } from '@curlytail/pegboard'
import { shortcutGroups, undoControls } from '@curlytail/pegboard'
import type { EditorState } from '../types'

// Listed with the zoom's keys, but no key runs it: the canvas pans itself while Space is held.
const PAN = { keys: ['space'], label: 'Hold and drag to pan the canvas', group: 'View' }

export function editorShortcuts(editor: EditorState): Shortcut[] {
  const history = undoControls({ undo: editor.undo, redo: editor.redo, canUndo: () => editor.canUndo, canRedo: () => editor.canRedo })
  return [
    ...editor.zoomShortcuts,
    ...editor.docks.panelList.value
      .filter((panel) => panel.key)
      .map((panel) => ({ keys: [panel.key!], run: () => editor.togglePanel(panel.id), group: 'Panels', label: panel.label })),
    { keys: ['v'], run: () => (editor.pointer = 'select'), group: 'Canvas', label: 'Select: a click picks what’s under it' },
    { keys: ['h'], run: () => (editor.pointer = 'try'), group: 'Canvas', label: 'Try: a tap does what it would for a reader' },
    ...history.shortcuts,
    { keys: ['meta', 'k'], run: () => (editor.open.palette = !editor.open.palette), whileTyping: true, group: 'Everything', label: 'Every command' },
    { keys: ['?'], run: () => (editor.open.shortcuts = !editor.open.shortcuts), group: 'Everything', label: 'These shortcuts' },
  ]
}

export const shortcutSheet = (editor: EditorState): ShortcutGroup[] =>
  [...editor.fromPlugins('shortcuts'), ...shortcutGroups([...editorShortcuts(editor), PAN])].filter((group) => group.items.length)
