import type { ChartColour, ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'
import { allWhole, extentOf, labelText, valueOf } from '../../../../utils/chartData'
import { labelStride, linearScale, textWidth, type ChartTick } from '../../../../utils/chartGeometry'
import { niceTicks } from '../../../../utils/niceTicks'

export interface LineLayoutInput {
  width: number
  height: number
  items: ChartItem[]
  series: Required<ChartSeries>[]
  area: boolean
  format: ChartFormat
  formatLabel: ChartFormat
}

/** A series drawn: its line and area as paths, and the points that stand alone, a gap either side, as dots. */
export interface DrawnSeries {
  key: string
  color: ChartColour
  line: string
  area: string
  lone: { x: number; y: number }[]
}

const PAD = 8
export const LABEL_GAP = 6

/** Each run of points without a gap, as `[x, y]` pairs. */
function runsOf(xs: number[], ys: (number | null)[]) {
  const runs: [number, number][][] = []
  let run: [number, number][] = []
  ys.forEach((y, index) => {
    if (y === null) {
      if (run.length) runs.push(run)
      run = []
    } else run.push([xs[index], y])
  })
  if (run.length) runs.push(run)
  return runs
}

const pathOf = (run: [number, number][]) => run.map(([x, y], index) => `${index ? 'L' : 'M'}${x},${y}`).join('')

/**
 * Where everything in a line chart is drawn in a box `width` by `height`: its value axis' ticks, its category axis'
 * labels (evenly spaced names, or a numeric axis' own ticks when every label is a number), each series' line and area,
 * and where each item's points are.
 */
export function lineLayout(input: LineLayoutInput) {
  const { width, height, items, series, area, format, formatLabel } = input
  const [low, high] = extentOf(items.flatMap((item) => series.map((entry) => valueOf(item, entry.key))))
  const [bottom, top] = area ? [Math.min(0, low), Math.max(0, high)] : [low, high]
  const values = niceTicks(bottom, top, Math.max(2, Math.floor(height / 48)), allWhole(items, series))
  const tickTexts = values.map(format)
  const numeric = items.every((item) => typeof item.label === 'number')
  const [firstX, lastX] = numeric ? extentOf(items.map((item) => item.label as number)) : [0, items.length - 1]

  const lastText = labelText(items.at(-1)?.label ?? '', formatLabel)
  const inset = { top: PAD, right: Math.max(PAD, textWidth(lastText) / 2), bottom: 22, left: Math.max(...tickTexts.map(textWidth)) + LABEL_GAP + 2 }
  const plot = {
    x: inset.left,
    y: inset.top,
    width: Math.max(0, width - inset.left - inset.right),
    height: Math.max(0, height - inset.top - inset.bottom),
  }

  const scaleY = linearScale([values[0], values.at(-1)!], [plot.y + plot.height, plot.y])
  const scaleX = firstX === lastX ? () => plot.x + plot.width / 2 : linearScale([firstX, lastX], [plot.x, plot.x + plot.width])
  const xs = items.map((item, index) => scaleX(numeric ? (item.label as number) : index))
  const ticks: ChartTick[] = values.map((value, index) => ({ value, text: tickTexts[index], at: scaleY(value) }))
  const floor = scaleY(Math.max(values[0], Math.min(0, values.at(-1)!)))

  const xLabels = numeric ? numericLabels(firstX, lastX, plot.width, scaleX, formatLabel) : categoryLabels(items, xs, plot.width, formatLabel)
  const points = items.map((item) =>
    series.map((entry) => {
      const value = valueOf(item, entry.key)
      return value === null ? null : scaleY(value)
    }),
  )

  const drawn: DrawnSeries[] = series.map((entry, seriesIndex) => {
    const runs = runsOf(
      xs,
      points.map((row) => row[seriesIndex]),
    )
    return {
      key: entry.key,
      color: entry.color,
      line: runs.map(pathOf).join(''),
      area: area ? runs.map((run) => `${pathOf(run)}V${floor}H${run[0][0]}Z`).join('') : '',
      lone: runs.filter((run) => run.length === 1).map(([[x, y]]) => ({ x, y })),
    }
  })

  return { plot, ticks, xLabels, xs, points, series: drawn, labels: items.map((item) => labelText(item.label, formatLabel)) }
}

function categoryLabels(items: ChartItem[], xs: number[], room: number, formatLabel: ChartFormat): ChartTick[] {
  const texts = items.map((item) => labelText(item.label, formatLabel))
  const stride = labelStride(texts, room / Math.max(items.length - 1, 1))
  return texts.flatMap((text, index) => (index % stride === 0 ? [{ value: index, text, at: xs[index] }] : []))
}

function numericLabels(first: number, last: number, room: number, scaleX: (value: number) => number, formatLabel: ChartFormat): ChartTick[] {
  return niceTicks(first, last, Math.max(2, Math.floor(room / 80)))
    .filter((value) => value >= first && value <= last)
    .map((value) => ({ value, text: formatLabel(value), at: scaleX(value) }))
}

/** The item whose points are nearest across to `x`. */
export function nearestIndex(xs: number[], x: number) {
  let nearest = 0
  xs.forEach((at, index) => {
    if (Math.abs(at - x) < Math.abs(xs[nearest] - x)) nearest = index
  })
  return nearest
}
