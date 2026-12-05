import type { Component, MaybeRefOrGetter } from 'vue'
import type { BaseLineSide } from './base'
import type { useDocks } from '../features/docks/scripts/useDocks'

/** A dock's side, as the line of text runs: `start` is the left, and right to left the right. */
export type DockSideName = BaseLineSide

/** A panel the docks place: where it starts, and what its group draws for it. */
export interface DockPanel {
  id: string
  label?: string
  icon?: string
  side?: DockSideName
  /** Panels naming the same group start as its tabs. */
  group?: string
  float?: boolean
  open?: boolean
  width?: string
  /** Its group's starting share of its side's height. */
  weight?: number
  /** Only as tall as it needs, rather than sharing the side's height. */
  fit?: boolean
  head?: boolean
  key?: string
  component?: Component
  actions?: Component
}

/** Where the panels are: each side a column of groups, each group its panels' ids, and those floating. */
export interface DocksLayout {
  start: string[][]
  end: string[][]
  floating: string[]
}

export type DockLocation = { floating: true } | { side: DockSideName; group: number }

/** Where a panel is moved to: a group's tabs, a group of its own at `at` in a side's column, or floating. */
export type DockPlace = { floating: true } | { side: DockSideName; group: number; tab: true } | { side: DockSideName; at?: number }

export interface DockRect {
  left: number
  top: number
  width: number
  height: number
}

/** Where a dragged panel can be dropped: `rect` where the pointer picks it, `line` the y a split goes at. */
export interface DockDropZone {
  rect: DockRect
  to: DockPlace
  line?: number
}

export interface PanelDrag {
  id: string
  x: number
  y: number
  zones: DockDropZone[]
  target?: DockDropZone
}

/** A side's group, as `DockSide` draws it: `active` the open panel, if any. */
export interface DockGroupView {
  index: number
  ids: string[]
  panels: DockPanel[]
  active?: DockPanel
}

export type OpenDockGroup = DockGroupView & { active: DockPanel }

/** In rem. */
export interface DockWidths {
  start: number
  end: number
}

export interface DocksOptions {
  panels?: MaybeRefOrGetter<DockPanel[] | undefined>
  storageKey?: string
  widths?: DockWidths
  canvasMin?: number
  sheetBelow?: number
}

export type Docks = ReturnType<typeof useDocks>
