import type { Guide } from '../../../../types/canvas'
import type { GuideDrag, RulerTick } from './CanvasRulers.types'

/**
 * A canvas's rulers, worked out: which ticks to draw at a zoom, and where a point on the screen is on the canvas.
 * `origin` is where the canvas's 0 is, in px from the rulers' start; `scale` is the zoom.
 */

/** How thick a ruler is, in px. */
export const RULER_SIZE = 20

const NICE = [1, 2, 5]

/**
 * The canvas units between labelled ticks at `scale`: 1, 2 or 5 times a power of ten, at least `room` px apart on the
 * screen; and between the small ticks in between (`minor`).
 */
export function tickStep(scale: number, room = 50): { step: number; minor: number } {
  for (let exponent = -1; exponent < 9; exponent++)
    for (const nice of NICE) {
      const step = nice * 10 ** exponent
      if (step * scale >= room) return { step, minor: step / (nice === 2 ? 4 : 5) }
    }
  throw new Error(`[pegboard] A scale of ${scale} is too small for a ruler.`)
}

/**
 * The ticks along a ruler `length` px long: each `at` px from its start, its `value` in canvas units, and `major`
 * (labelled) or not.
 */
export function rulerTicks({ origin, scale, length }: { origin: number; scale: number; length: number }): RulerTick[] {
  const { step, minor } = tickStep(scale)
  const perMajor = Math.round(step / minor)
  const first = Math.floor(canvasAt(0, origin, scale) / minor)
  const last = Math.ceil(canvasAt(length, origin, scale) / minor)
  const ticks: RulerTick[] = []
  for (let count = first; count <= last; count++) {
    const value = Number((count * minor).toFixed(4))
    ticks.push({ at: screenAt(value, origin, scale), value, major: count % perMajor === 0 })
  }
  return ticks
}

/** Where `px` (from the rulers' start) is on the canvas, in its units. */
export const canvasAt = (px: number, origin: number, scale: number) => (px - origin) / scale

/** Where canvas position `value` is on the screen, in px from the rulers' start. */
export const screenAt = (value: number, origin: number, scale: number) => origin + value * scale

/**
 * The guides once one's let go: guide `index` (or a new one, without) at `at` across `axis`, or gone when it's let go
 * back on its ruler (`onRuler`).
 */
export function guidesAfterDrag(guides: Guide[], { index, axis, at, onRuler }: GuideDrag): Guide[] {
  if (onRuler) return index === undefined ? guides : guides.filter((_, each) => each !== index)
  if (index === undefined) return [...guides, { axis, at }]
  return guides.map((guide, each) => (each === index ? { axis, at } : guide))
}
