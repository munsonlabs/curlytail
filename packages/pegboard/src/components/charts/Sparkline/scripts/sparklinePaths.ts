import { extentOf } from '../../../../utils/chartData'
import { linearScale } from '../../../../utils/chartGeometry'

/** The room left round a sparkline's line, so a 2px stroke and its end dot aren't cut off at the box's edge. */
const EDGE = 4

/** A sparkline's line and area in a box `width` by `height`, its lowest value at the bottom, and where its last point is. */
export function sparklinePaths(values: number[], width: number, height: number) {
  const [low, high] = extentOf(values)
  const scaleX = values.length > 1 ? linearScale([0, values.length - 1], [EDGE, width - EDGE]) : () => width / 2
  const scaleY = low === high ? () => height / 2 : linearScale([low, high], [height - EDGE, EDGE])
  const points = values.map((value, index) => [scaleX(index), scaleY(value)] as const)
  const line = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x},${y}`).join('')
  const area = points.length ? `${line}V${height}H${points[0][0]}Z` : ''
  const [lastX, lastY] = points.at(-1) ?? [0, 0]
  return { line, area, last: { x: lastX, y: lastY } }
}
