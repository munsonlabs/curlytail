import type { Component } from 'vue'

/**
 * One print: where its corner is, as a share of the trail's width and height from the trail's corner (0 to 1, and
 * past them outside it); how big it is, in pixels; and how it's turned, in degrees.
 */
export interface MarkStep {
  x: number
  y: number
  size: number
  turn: number
}

export interface MarkTrailProps {
  /** What each print is: an app's own mark. */
  mark: Component
  /** Whether something's under way: the prints press in, one after another. */
  walking?: boolean
  steps?: readonly MarkStep[]
  ui?: { root?: string; print?: string }
}
