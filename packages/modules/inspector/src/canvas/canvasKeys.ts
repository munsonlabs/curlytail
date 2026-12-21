import type { CanvasKey } from '../types'

export const CANVAS_KEYS: CanvasKey[] = [
  { action: 'duplicate', keys: ['meta', 'd'], label: 'Duplicate what’s selected' },
  { action: 'moveUp', keys: ['meta', 'arrowup'], label: 'Move it up among its siblings' },
  { action: 'moveDown', keys: ['meta', 'arrowdown'], label: 'Move it down among its siblings' },
  { action: 'remove', keys: ['backspace'], label: 'Delete it, or hide it in a variant' },
  { action: 'remove', keys: ['delete'], label: 'The same as ⌫' },
  { action: 'deselect', keys: ['escape'], label: 'Select nothing' },
]
