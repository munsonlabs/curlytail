/** A box on a canvas, in the canvas's own units. */
export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export type Axis = 'x' | 'y'

/** A guide dragged out of a ruler: a line down the canvas at `x = at` (`axis` `x`), or across it at `y = at`. */
export interface Guide {
  axis: Axis
  at: number
}

/** A line showing what a box lines up with: a guide's whole length, or from `from` to `to`. */
export interface SnapLine extends Guide {
  from?: number
  to?: number
}

/** A canvas's zoom: a scale, or `fit` to follow the room. */
export type Zoom = number | 'fit'

export interface Size {
  width: number
  height: number
}

/** How a canvas fits what's on it: up to `max`, with `padding` left round it (for the bars). */
export interface FitOptions {
  max?: number
  padding?: { x: number; y: number }
}

export interface Edges {
  left: number
  right: number
  top: number
  bottom: number
}
