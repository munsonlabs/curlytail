import { computed, shallowRef } from 'vue'
import type { HistoryChange, HistoryStep } from '../types/panels'

/**
 * An editor's undo history, as labelled steps: `record(label, { undo, redo })` after each change, with how to take it
 * back and make it again. `steps` (each `{ label, at, undo, redo }`) and `position` (how many are made: 0 is where it
 * started) say where it is; `undo`, `redo`, `canUndo`, `canRedo` are what `undoControls` takes, and `goTo(position)`
 * jumps to any step, as `UndoHistory` does. A change made after an undo drops the steps undone. Only the last `limit`
 * are kept.
 */
export function useHistory({ limit = 100 }: { limit?: number } = {}) {
  const steps = shallowRef<HistoryStep[]>([])
  const position = shallowRef(0)

  function record(label: string, { undo, redo }: HistoryChange) {
    const kept = [...steps.value.slice(0, position.value), { label, at: Date.now(), undo, redo }]
    steps.value = kept.slice(-limit)
    position.value = steps.value.length
  }

  function undo() {
    if (position.value === 0) return
    position.value -= 1
    steps.value[position.value].undo()
  }

  function redo() {
    if (position.value === steps.value.length) return
    steps.value[position.value].redo()
    position.value += 1
  }

  /** Undoes or redoes, one step at a time, until `target` steps are made. */
  function goTo(target: number) {
    const wanted = Math.min(Math.max(target, 0), steps.value.length)
    while (position.value > wanted) undo()
    while (position.value < wanted) redo()
  }

  /** Forgets every step, leaving things as they are. */
  function clear() {
    steps.value = []
    position.value = 0
  }

  return {
    steps,
    position,
    record,
    undo,
    redo,
    goTo,
    clear,
    canUndo: computed(() => position.value > 0),
    canRedo: computed(() => position.value < steps.value.length),
  }
}
