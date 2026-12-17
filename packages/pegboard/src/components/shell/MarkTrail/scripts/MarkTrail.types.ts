import type { Component } from 'vue'

/** One print: where it is from the trail's corner, how big and how it's turned, in pixels and degrees. */
export interface MarkStep {
  x: number
  y: number
  size: number
  turn: number
}

export interface MarkTrailProps {
  /** What each print is: a paw, say. */
  mark: Component
  /** Whether something's under way: the prints press in, one after another. */
  walking?: boolean
  steps?: readonly MarkStep[]
  ui?: { root?: string; print?: string }
}
