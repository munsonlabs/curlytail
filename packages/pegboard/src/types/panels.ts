import type { MaybeRefOrGetter } from 'vue'
import type { BaseMenuItem } from './base'

export interface HistoryStep {
  /** What it did, as a person would say it (`Add a card`). */
  label: string
  /** When it was made, in milliseconds. */
  at: number
  undo: () => void
  redo: () => void
}

export interface HistoryChange {
  undo: () => void
  redo: () => void
}

/** What `undoControls` takes: `useHistory`'s, or any history's. */
export interface UndoableHistory {
  undo: () => void
  redo: () => void
  canUndo: MaybeRefOrGetter<boolean>
  canRedo: MaybeRefOrGetter<boolean>
}

/** Undo or redo as a menu item, or a toolbar button. */
export interface UndoControl extends BaseMenuItem {
  label: string
  icon: string
  kbds: string[]
  disabled: boolean
  onSelect?: () => void
  onClick?: () => void
}
