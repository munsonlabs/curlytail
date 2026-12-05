import type { Axis, Guide, Rect, SnapLine } from '../types/canvas'

/**
 * Snapping, as design tools do it: a value pulled onto the nearest of some targets when it comes close, and a moving
 * box's edges and centre pulled onto guides and the other boxes' edges and centres, with the lines that show it.
 * Everything is in the canvas's own units.
 */

interface SnapTarget {
  at: number
  rect?: Rect
}

/** Of each value and each target, the pair closest together, if within `threshold`: how far the value moves to it. */
function closest(values: number[], targets: number[], threshold: number) {
  let best: { target: number; offset: number } | undefined
  for (const value of values)
    for (const target of targets) {
      const offset = target - value
      if (Math.abs(offset) <= threshold && (!best || Math.abs(offset) < Math.abs(best.offset))) best = { target, offset }
    }
  return best
}

/** `value`, or the nearest of `targets` to it when one is within `threshold`. */
export function snap(value: number, targets: number[], threshold: number): number {
  return closest([value], targets, threshold)?.target ?? value
}

const SIDES = {
  x: { start: 'x', size: 'width', across: 'y', acrossSize: 'height' },
  y: { start: 'y', size: 'height', across: 'x', acrossSize: 'width' },
} as const

const stopsOf = (rect: Rect, axis: Axis) => {
  const { start, size } = SIDES[axis]
  return [rect[start], rect[start] + rect[size] / 2, rect[start] + rect[size]]
}

/** What a rect can snap to along `axis`: the guides across it, and the other rects' stops, each knowing its rect. */
const targetsOf = (axis: Axis, guides: Guide[], rects: Rect[]): SnapTarget[] => [
  ...guides.filter((guide) => guide.axis === axis).map((guide) => ({ at: guide.at })),
  ...rects.flatMap((rect) => stopsOf(rect, axis).map((at) => ({ at, rect }))),
]

/** The line showing `rect` lined up with `target` along `axis`: a guide's whole length, or from one rect to the other. */
function lineFor(axis: Axis, rect: Rect, target: SnapTarget): SnapLine {
  if (!target.rect) return { axis, at: target.at }
  const { across, acrossSize } = SIDES[axis]
  const from = Math.min(rect[across], target.rect[across])
  const to = Math.max(rect[across] + rect[acrossSize], target.rect[across] + target.rect[acrossSize])
  return { axis, at: target.at, from, to }
}

/** Lines at the same place joined into one, a guide's whole length winning. */
function joined(lines: SnapLine[]): SnapLine[] {
  const byPlace = new Map<string, SnapLine>()
  for (const line of lines) {
    const key = `${line.axis}:${line.at}`
    const before = byPlace.get(key)
    if (!before) byPlace.set(key, line)
    else if (line.from === undefined || before.from === undefined) byPlace.set(key, { axis: line.axis, at: line.at })
    else byPlace.set(key, { ...before, from: Math.min(before.from, line.from), to: Math.max(before.to!, line.to!) })
  }
  return [...byPlace.values()]
}

/**
 * Where a moving `rect` settles: its left, centre or right pulled onto the nearest guide across x, or another rect's
 * left, centre or right, when one is within `threshold` (and the same down y). `lines` are what it lines up with there:
 * `axis` `x` is a line down the canvas at `x = at`, `y` one across it, from `from` to `to` (a guide's has neither:
 * it runs the whole way).
 */
export function snapRect(
  rect: Rect,
  { guides = [], rects = [], threshold = 6 }: { guides?: Guide[]; rects?: Rect[]; threshold?: number } = {},
): { x: number; y: number; lines: SnapLine[] } {
  const moved = { ...rect }
  for (const axis of ['x', 'y'] as const) {
    const near = closest(
      stopsOf(rect, axis),
      targetsOf(axis, guides, rects).map((target) => target.at),
      threshold,
    )
    if (near) moved[SIDES[axis].start] += near.offset
  }
  const lines: SnapLine[] = []
  for (const axis of ['x', 'y'] as const) {
    const stops = stopsOf(moved, axis)
    for (const target of targetsOf(axis, guides, rects))
      if (stops.some((stop) => Math.abs(stop - target.at) < 0.01)) lines.push(lineFor(axis, moved, target))
  }
  return { x: moved.x, y: moved.y, lines: joined(lines) }
}
