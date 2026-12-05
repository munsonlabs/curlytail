import type { BaseOrientation } from '../../../../types/base'

/** A pane of a split, its sizes in percent of the split: `size` it starts at, `collapsible` to fold to `collapsedSize`. */
export interface BaseSplitPane {
  id: string
  label?: string
  size?: number
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapsedSize?: number
}

export interface BaseSplitPanesProps {
  panes: BaseSplitPane[]
  orientation?: BaseOrientation
  storageKey?: string
  stack?: boolean
  ui?: { root?: string; pane?: string; handle?: string }
}
