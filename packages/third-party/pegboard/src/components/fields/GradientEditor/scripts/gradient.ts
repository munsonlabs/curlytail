import { formatColour, parseColour } from '../../../../utils/colour'
import { splitCss } from '../../../../utils/splitCss'
import type { Gradient, GradientStop } from './GradientEditor.types'

/**
 * A CSS gradient as an editor holds it: `{ type, angle, shape, stops }`, `type` `linear` or `radial`, `angle` in
 * degrees (a linear one's), `shape` what a radial one starts with (`circle`, `ellipse at top`), and `stops` each
 * `{ colour, position }`, the position a percentage. Read from the value and written back.
 */

const GRADIENT = /^(linear|radial)-gradient\(([\s\S]*)\)$/i
const ANGLE = /^(-?(?:\d+\.?\d*|\.\d+))(deg|turn|rad|grad)$/i
const DEGREES_IN: Record<string, number> = { deg: 1, turn: 360, rad: 180 / Math.PI, grad: 0.9 }
const SIDES: Record<string, number> = { top: 0, right: 90, bottom: 180, left: 270 }
// A corner's angle as a square box has it, which is near enough to edit from.
const CORNERS: Record<string, number> = { 'right top': 45, 'bottom right': 135, 'bottom left': 225, 'left top': 315 }
const POSITION = /^(-?(?:\d+\.?\d*|\.\d+))%$/
const RADIAL_START = /^(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner|at)\b/i

export const newGradient = (): Gradient => ({
  type: 'linear',
  angle: 90,
  shape: 'circle',
  stops: [
    { colour: '#000000', position: 0 },
    { colour: '#ffffff', position: 100 },
  ],
})

/** A linear gradient's direction (`90deg`, `0.25turn`, `to top right`) in degrees; undefined when it isn't one. */
function readAngle(text: string | undefined): number | undefined {
  if (text === undefined) return undefined
  const angle = ANGLE.exec(text)
  if (angle) return parseFloat(angle[1]) * DEGREES_IN[angle[2].toLowerCase()]
  const sides = /^to\s+(.+)$/i.exec(text)?.[1].toLowerCase().split(/\s+/)
  if (!sides) return undefined
  return sides.length === 1 ? SIDES[sides[0]] : CORNERS[[...sides].sort().join(' ')]
}

/** One stop (`red`, `#fff 20%`, `blue 10% 30%`, which is two), its positions percentages or left to be worked out. */
function readStop(text: string): { colour: string; position: number | undefined }[] | undefined {
  const [colour, ...positions] = splitCss(text, ' ')
  if (!colour || POSITION.test(colour) || positions.length > 2) return undefined
  const numbers = positions.map((position) => (position === '0' ? 0 : parseFloat(POSITION.exec(position)?.[1] ?? 'NaN')))
  if (numbers.some(Number.isNaN)) return undefined
  return numbers.length ? numbers.map((position) => ({ colour, position })) : [{ colour, position: undefined }]
}

/** Positions left out worked out as CSS does: the first at 0%, the last at 100%, those between spread evenly. */
function placeStops(stops: { colour: string; position: number | undefined }[]): GradientStop[] {
  const placed = stops.map((stop) => ({ ...stop }))
  const last = placed[placed.length - 1]
  if (placed[0].position === undefined) placed[0].position = 0
  if (last.position === undefined) last.position = 100
  for (let at = 1; at < placed.length; at++) {
    if (placed[at].position !== undefined) continue
    const before = at - 1
    let after = at
    while (placed[after].position === undefined) after++
    const from = placed[before].position!
    const gap = (placed[after].position! - from) / (after - before)
    for (let between = at; between < after; between++) placed[between].position = from + gap * (between - before)
  }
  return placed.map(({ colour, position }) => ({ colour, position: Math.round(position! * 10) / 10 }))
}

/**
 * A `linear-gradient()` or `radial-gradient()`, its stops' positions worked out where they're left out. Undefined for
 * anything else, or one it can't edit (a stop placed in px, a colour hint), for the editor to say so.
 */
export function parseGradient(css: string | null | undefined): Gradient | undefined {
  const match = GRADIENT.exec(String(css ?? '').trim())
  if (!match) return undefined
  const type = match[1].toLowerCase() as Gradient['type']
  const parts = splitCss(match[2], ',')
  let angle = 180
  // A radial gradient is an ellipse unless it says; a linear one turned radial is a circle.
  let shape = type === 'radial' ? 'ellipse' : 'circle'
  const turned = type === 'linear' ? readAngle(parts[0]) : undefined
  if (turned !== undefined) {
    angle = turned
    parts.shift()
  }
  if (type === 'radial' && RADIAL_START.test(parts[0])) shape = parts.shift()!
  const stops = parts.map(readStop)
  if (stops.length < 2 || !stops.every((stop) => stop !== undefined)) return undefined
  return { type, angle, shape, stops: placeStops(stops.flat()) }
}

/**
 * Stops in the order CSS needs them, by position (those at the same place kept as they were).
 */
export const sortStops = (stops: GradientStop[]): GradientStop[] => [...stops].sort((a, b) => a.position - b.position)

/** A stop as CSS writes it: `#fff 20%`. */
const stopCss = ({ colour, position }: GradientStop) => `${colour} ${Math.round(position * 10) / 10}%`

/**
 * A gradient as CSS: `linear-gradient(90deg, #000 0%, #fff 100%)`, or `radial-gradient(circle, …)`, the stops in order.
 */
export function formatGradient({ type, angle, shape, stops }: Gradient): string {
  const start = type === 'radial' ? shape || 'circle' : `${Math.round(angle * 10) / 10}deg`
  return `${type}-gradient(${[start, ...sortStops(stops).map(stopCss)].join(', ')})`
}

/**
 * The stops as a bar draws them, left to right whatever the gradient's direction: `linear-gradient(to right, …)`.
 */
export const stopsBar = (stops: GradientStop[]): string => `linear-gradient(to right, ${sortStops(stops).map(stopCss).join(', ')})`

/**
 * The colour a gradient has at `position`: what a stop added there starts as. Between two colours it can read, the
 * mix of them; otherwise the nearer stop's own.
 */
export function colourAt(stops: GradientStop[], position: number): string {
  const sorted = sortStops(stops)
  const after = sorted.findIndex((stop) => stop.position >= position)
  if (after <= 0) return (after === 0 ? sorted[0] : sorted[sorted.length - 1]).colour
  const [left, right] = [sorted[after - 1], sorted[after]]
  const [from, to] = [parseColour(left.colour), parseColour(right.colour)]
  const share = right.position === left.position ? 0 : (position - left.position) / (right.position - left.position)
  if (!from || !to) return share < 0.5 ? left.colour : right.colour
  const mix = (key: 'r' | 'g' | 'b' | 'a') => from[key] + (to[key] - from[key]) * share
  return formatColour({ r: mix('r'), g: mix('g'), b: mix('b'), a: Math.round(mix('a') * 100) / 100 })
}

/**
 * Where a stop added with a button goes: the middle of the widest gap between two stops (or before the first, or
 * after the last).
 */
export function openPlace(stops: GradientStop[]): number {
  const places = [0, ...sortStops(stops).map((stop) => stop.position), 100]
  let widest = 0
  for (let at = 1; at < places.length; at++) if (places[at] - places[at - 1] > places[widest + 1] - places[widest]) widest = at - 1
  return Math.round(((places[widest] + places[widest + 1]) / 2) * 10) / 10
}
