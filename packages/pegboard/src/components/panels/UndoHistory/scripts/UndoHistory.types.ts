import type { MaybeRefOrGetter } from 'vue'

/** A step as `UndoHistory` lists it: `useHistory`'s steps carry more, which it doesn't need. */
export interface ListedStep {
  label: string
  at?: number
}

export type HistoryRowState = 'done' | 'current' | 'undone'

export interface HistoryRow {
  label: string
  at?: number
  position: number
  state: HistoryRowState
}

/** What `UndoHistory` draws: `useHistory`'s, or any history with steps, a position and a way to go to one. */
export interface ListedHistory {
  steps: MaybeRefOrGetter<ListedStep[]>
  position: MaybeRefOrGetter<number>
  goTo: (position: number) => void
}

/** Classes for `UndoHistory`'s parts, by their `data-slot`s. */
export interface UndoHistoryUi {
  root?: string
  item?: string
  row?: string
  mark?: string
  label?: string
  time?: string
}

export interface UndoHistoryProps {
  history: ListedHistory
  startLabel?: string
  times?: boolean
  label?: string
  ui?: UndoHistoryUi
}
