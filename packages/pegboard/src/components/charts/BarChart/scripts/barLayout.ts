import type { ChartColour, ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'
import type { BaseOrientation } from '../../../../types/base'
import { allWhole, extentOf, labelText, valueOf } from '../../../../utils/chartData'
import { BAR_GAP, BAR_THICKNESS, barPath, labelStride, linearScale, textWidth, type BarEnd, type ChartTick } from '../../../../utils/chartGeometry'
import { niceTicks } from '../../../../utils/niceTicks'
import type { BarChartLayout } from './BarChart.types'

export interface BarLayoutInput {
  width: number
  height: number
  items: ChartItem[]
  series: Required<ChartSeries>[]
  orientation: BaseOrientation
  layout: BarChartLayout
  format: ChartFormat
  formatLabel: ChartFormat
}

/** A bar, drawn: its path, its colour, the category and series it's for, and the strip along its data end. */
export interface Bar {
  id: string
  index: number
  color: ChartColour
  path: string
  cap: { x: number; y: number; width: number; height: number }
}

/** A category's band: its whole slot (what's hovered), its label and where that's written, and its bars' far end. */
export interface Band {
  index: number
  x: number
  y: number
  width: number
  height: number
  label: string
  showsLabel: boolean
  labelAt: number
  reach: number
}

const PAD = 8
export const LABEL_GAP = 6
/** How thick a soft bar's solid data end is. */
const CAP = 2

/** The values each category's bars end at: each series' own, or, stacked, its running totals up and down. */
function valueRange(items: ChartItem[], series: Required<ChartSeries>[], layout: BarChartLayout): [number, number] {
  if (layout === 'grouped') return extentOf(items.flatMap((item) => series.map((entry) => valueOf(item, entry.key))))
  const totals = items.flatMap((item) => {
    const values = series.map((entry) => valueOf(item, entry.key) ?? 0)
    return [
      values.filter((value) => value > 0).reduce((sum, value) => sum + value, 0),
      values.filter((value) => value < 0).reduce((sum, value) => sum + value, 0),
    ]
  })
  return extentOf(totals)
}

/**
 * Where everything in a bar chart is drawn in a box `width` by `height`: its value axis' ticks, its categories' bands,
 * and each bar, grouped side by side or stacked, from a baseline at zero.
 */
export function barLayout(input: BarLayoutInput) {
  const { width, height, items, series, orientation, layout, format, formatLabel } = input
  const vertical = orientation === 'vertical'
  const [low, high] = valueRange(items, series, layout)
  const valueRoom = vertical ? height : width
  const tickCount = Math.max(2, Math.floor(valueRoom / (vertical ? 48 : 80)))
  const values = niceTicks(Math.min(0, low), Math.max(0, high), tickCount, allWhole(items, series))
  const tickTexts = values.map(format)
  const labels = items.map((item) => labelText(item.label, formatLabel))

  const inset = vertical
    ? { top: PAD, right: PAD, bottom: 22, left: Math.max(...tickTexts.map(textWidth)) + LABEL_GAP + 2 }
    : {
        top: PAD,
        right: Math.max(PAD, textWidth(tickTexts.at(-1)!) / 2),
        bottom: 22,
        left: Math.min(Math.max(0, ...labels.map(textWidth)), width * 0.4) + LABEL_GAP + 2,
      }
  const plot = {
    x: inset.left,
    y: inset.top,
    width: Math.max(0, width - inset.left - inset.right),
    height: Math.max(0, height - inset.top - inset.bottom),
  }

  const domain: [number, number] = [values[0], values.at(-1)!]
  const scale = vertical ? linearScale(domain, [plot.y + plot.height, plot.y]) : linearScale(domain, [plot.x, plot.x + plot.width])
  const ticks: ChartTick[] = values.map((value, index) => ({ value, text: tickTexts[index], at: scale(value) }))
  const baseline = scale(0)

  const bandSize = (vertical ? plot.width : plot.height) / Math.max(items.length, 1)
  const stride = vertical ? labelStride(labels, bandSize) : Math.max(1, Math.ceil(14 / Math.max(bandSize, 1)))
  const lanes = layout === 'grouped' ? series.length : 1
  const thickness = Math.max(1, Math.min(BAR_THICKNESS, (bandSize * 0.72 - BAR_GAP * (lanes - 1)) / lanes))
  const groupSize = thickness * lanes + BAR_GAP * (lanes - 1)

  const bars: Bar[] = []
  const bands: Band[] = items.map((item, index) => {
    const bandStart = (vertical ? plot.x : plot.y) + index * bandSize
    const groupStart = bandStart + (bandSize - groupSize) / 2
    const ends: number[] = [baseline]
    const place = (seriesIndex: number, lane: number, from: number, to: number, end: BarEnd) => {
      const across = groupStart + lane * (thickness + BAR_GAP)
      const [near, far] = [Math.min(from, to), Math.max(from, to)]
      const path = vertical ? barPath(across, near, thickness, far - near, end) : barPath(near, across, far - near, thickness, end)
      const capLength = Math.min(CAP, far - near)
      const capStart = to > from ? to - capLength : to
      const cap = vertical
        ? { x: across, y: capStart, width: thickness, height: capLength }
        : { x: capStart, y: across, width: capLength, height: thickness }
      bars.push({ id: `${index}-${series[seriesIndex].key}`, index, color: series[seriesIndex].color, path, cap })
      ends.push(to)
    }

    if (layout === 'grouped') {
      series.forEach((entry, seriesIndex) => {
        const value = valueOf(item, entry.key)
        if (value === null || value === 0) return
        place(seriesIndex, seriesIndex, baseline, scale(value), endOf(vertical, value))
      })
    } else {
      stack(item, series, scale, vertical, place)
    }

    const reach = vertical ? Math.min(...ends) : Math.max(...ends)
    const label = labels[index]
    return vertical
      ? {
          index,
          x: bandStart,
          y: plot.y,
          width: bandSize,
          height: plot.height,
          label,
          showsLabel: index % stride === 0,
          labelAt: bandStart + bandSize / 2,
          reach,
        }
      : {
          index,
          x: plot.x,
          y: bandStart,
          width: plot.width,
          height: bandSize,
          label,
          showsLabel: index % stride === 0,
          labelAt: bandStart + bandSize / 2,
          reach,
        }
  })

  return { plot, ticks, baseline, bands, bars, groupSize }
}

const endOf = (vertical: boolean, value: number): BarEnd => (vertical ? (value > 0 ? 'up' : 'down') : value > 0 ? 'right' : 'left')

type Place = (seriesIndex: number, lane: number, from: number, to: number, end: BarEnd) => void

/** A category's segments stacked from the baseline, up for what's above zero and down for what's below, a gap between. */
function stack(item: ChartItem, series: Required<ChartSeries>[], scale: (value: number) => number, vertical: boolean, place: Place) {
  for (const sign of [1, -1]) {
    const parts = series.map((entry, seriesIndex) => ({ seriesIndex, value: valueOf(item, entry.key) ?? 0 })).filter(({ value }) => value * sign > 0)
    let total = 0
    parts.forEach(({ seriesIndex, value }, partIndex) => {
      const from = scale(total)
      total += value
      const to = scale(total)
      const direction = Math.sign(to - from)
      const start = partIndex > 0 ? from + direction * BAR_GAP : from
      if ((to - start) * direction <= 0) return
      place(seriesIndex, 0, start, to, partIndex === parts.length - 1 ? endOf(vertical, value) : null)
    })
  }
}
