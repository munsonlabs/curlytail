/** What a scrub gives with each step: `record` for its first, and the move, for its Shift or Alt. */
export interface ScrubChange {
  record: boolean
  event: PointerEvent
}

export interface InspectorRowProps {
  label: string
  name?: string
  code?: boolean
  scrubbable?: boolean
  value?: unknown
  defaultValue?: unknown
  changed?: boolean
  resetLabel?: string
  mixed?: boolean
  mixedLabel?: string
  top?: boolean
  ui?: { root?: string; label?: string; field?: string; mixed?: string }
}
