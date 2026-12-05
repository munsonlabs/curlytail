/** How far across a chart, as a share of its width, a tooltip turns to open toward the start, so it stays on it. */
const TOOLTIP_TURN = 0.62
/** The least room, in px, a tooltip keeps from the chart's top and bottom. */
const TOOLTIP_MARGIN = 28

/** Which way a tooltip at `x` opens: toward the end, until it's past the turn. */
export const tooltipSide = (x: number, width: number): 'start' | 'end' => (x > width * TOOLTIP_TURN ? 'start' : 'end')

/** A tooltip's `y`, kept clear of the chart's top and bottom. */
export const tooltipY = (y: number, height: number): number =>
  Math.min(Math.max(y, TOOLTIP_MARGIN), Math.max(TOOLTIP_MARGIN, height - TOOLTIP_MARGIN))

/** A tick on a value axis: its value written, and where it is along the axis, in px. */
export interface ChartTick {
  value: number
  text: string
  at: number
}

/** The thickest a bar is drawn, so a band's leftover is air. */
export const BAR_THICKNESS = 24
/** The corner on a bar's data end. */
export const BAR_RADIUS = 4
/** The gap in the surface's colour between bars that touch. */
export const BAR_GAP = 2

/** About how wide `text` is in a chart's 11px labels: wide enough to keep labels from meeting. */
export const textWidth = (text: string) => text.length * 6.4

/** A straight scale: `domain` onto `range`. */
export function linearScale([from, to]: [number, number], [start, end]: [number, number]) {
  const span = to - from || 1
  return (value: number) => start + ((value - from) / span) * (end - start)
}

/** Which way a bar's rounded data end faces. */
export type BarEnd = 'up' | 'down' | 'left' | 'right' | null

/**
 * A bar as an SVG path: a rectangle `x`, `y`, `width`, `height`, its data end (`end`) rounded by `BAR_RADIUS` and its
 * baseline end square. A bar with no end to round (a stack's inner segment) is square all round.
 */
export function barPath(x: number, y: number, width: number, height: number, end: BarEnd): string {
  const right = x + width
  const bottom = y + height
  const radius = Math.min(BAR_RADIUS, width / 2, height / 2)
  if (!end || radius <= 0) return `M${x},${y}H${right}V${bottom}H${x}Z`
  const arc = (toX: number, toY: number) => `A${radius},${radius} 0 0 1 ${toX},${toY}`
  if (end === 'up') return `M${x},${bottom}V${y + radius}${arc(x + radius, y)}H${right - radius}${arc(right, y + radius)}V${bottom}Z`
  if (end === 'down') return `M${right},${y}V${bottom - radius}${arc(right - radius, bottom)}H${x + radius}${arc(x, bottom - radius)}V${y}Z`
  if (end === 'right') return `M${x},${y}H${right - radius}${arc(right, y + radius)}V${bottom - radius}${arc(right - radius, bottom)}H${x}Z`
  return `M${right},${bottom}H${x + radius}${arc(x, bottom - radius)}V${y + radius}${arc(x + radius, y)}H${right}Z`
}

/**
 * Which category labels an axis can show without them meeting: every one, or every second, third…, as many as fit
 * `room` px each.
 */
export function labelStride(texts: string[], room: number) {
  const widest = Math.max(0, ...texts.map(textWidth)) + 8
  return Math.max(1, Math.ceil(widest / Math.max(room, 1)))
}
