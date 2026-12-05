import type { HistoryRow, HistoryRowState, ListedStep } from './UndoHistory.types'

/**
 * The rows `UndoHistory` lists: where it started, then each step, each with the `position` going to it makes, and
 * whether it's `done`, the `current` one, or `undone` (made, then taken back).
 * @param position how many steps are made.
 * @param startLabel what the first row, before any step, says.
 */
export function historyRows(steps: ListedStep[], position: number, startLabel: string): HistoryRow[] {
  const rows: ListedStep[] = [{ label: startLabel, at: undefined }, ...steps]
  return rows.map(({ label, at }, index) => ({ label, at, position: index, state: stateOf(index, position) }))
}

function stateOf(index: number, position: number): HistoryRowState {
  if (index === position) return 'current'
  return index < position ? 'done' : 'undone'
}
