/** What's dragged: plain data, which the drop target decides the meaning of. */
export type DragItem = Record<string | symbol, unknown>

/** How far a press has come since it started, in px. */
export interface PointerDelta {
  dx: number
  dy: number
}

export interface PointerDragHandlers {
  move?: (event: PointerEvent, delta: PointerDelta) => void
  end?: (event: PointerEvent, delta: PointerDelta) => void
}

export type DragAxis = 'x' | 'y'

export type DropPosition = 'before' | 'after' | 'inside'

export type DropEffect = 'move' | 'copy' | 'link'

/** Where a drag is over a drop zone: its item, the pointer, and the zone's element. */
export interface DropAt {
  item: DragItem
  x: number
  y: number
  element: Element
}

/** The line or box showing where something lands, in its rect's coordinates. */
export interface DropIndicatorShape {
  kind: 'line' | 'box'
  top: number
  left: number
  width: number
  height: number
}

export interface IndicatorOptions {
  axis?: DragAxis
  thickness?: number
}

export interface DragSourceOptions {
  item: () => DragItem
  canDrag?: () => boolean
  onStart?: () => void
  onEnd?: () => void
}

export interface DropZoneOptions {
  accepts: (item: DragItem) => boolean
  over?: (at: DropAt) => void
  leave?: () => void
  drop?: (at: DropAt) => void
  effect?: DropEffect | ((item: DragItem) => DropEffect)
}

export interface DragWatchers {
  start?: (item: DragItem) => void
  end?: (item: DragItem) => void
}

/** `v-drag`'s value: what the element carries while it's set. */
export interface DragBinding {
  item: DragItem
  onStart?: () => void
  onEnd?: () => void
}

/** Where a drop would land, worked out by `find`, and what's done with it when it's let go there. */
export interface Landing<Where> {
  find: (at: DropAt) => Where | undefined
  drop: (where: Where, at: DropAt) => void
}

export interface DropTargetOptions<Where> extends Landing<Where> {
  accepts: (item: DragItem) => boolean
  effect?: DropZoneOptions['effect']
}

export type Unregister = () => void
