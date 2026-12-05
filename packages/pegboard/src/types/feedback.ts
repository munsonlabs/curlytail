/** A toast's colour: `error` for something that wasn't done. */
export type NotifyColour = 'neutral' | 'error'

/** What went wrong, as a failure carries it: an `Error`, or anything with a `message`. */
export interface Problem {
  message?: string
  status?: number
}

/** `useNotify`'s toasts, each answering the toast it adds. */
export interface Notify {
  (title: string, color?: NotifyColour): unknown
  failed: (error: unknown, title?: string) => unknown
  failing: (title?: string) => (error: unknown) => unknown
  undoable: (title: string, undo: () => unknown, options?: { description?: string; icon?: string }) => unknown
}

export type Moment = string | number | Date

/** How `formatWhen` writes a time: a date and a time, a day, or a time. */
export type WhenStyle = 'moment' | 'day' | 'time'

/** How `useSynced` reads and writes a value from a server. */
export interface SyncedOptions<Value> {
  load: () => Promise<Value>
  save: (value: Value) => Promise<unknown>
  /** What a value the server hasn't got yet starts from. */
  seed?: Value
  /** Whether what was loaded is one the server hasn't got yet. */
  fresh?: (value: Value) => boolean
  delay?: number
  /** The value until it's loaded. */
  empty?: Value
}
