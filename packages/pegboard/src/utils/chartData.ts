import { fillLabel } from '../composables/useLabels'
import type { ChartColour, ChartFormat, ChartItem, ChartReading, ChartSeries } from '../types/charts'

const SERIES_COLOURS = 6

/** A chart's series with their colours: those given, or one `value` series, unnamed. Never more than six. */
export function resolveSeries(series: ChartSeries[] | undefined): Required<ChartSeries>[] {
  const given = series?.length ? series : [{ key: 'value', label: '' }]
  if (given.length > SERIES_COLOURS && given.some((entry) => !entry.color)) {
    throw new Error(`[pegboard] A chart draws ${SERIES_COLOURS} series at most: fold the rest into one, or give each its colour.`)
  }
  return given.map((entry, index) => ({ ...entry, color: entry.color ?? (((index % SERIES_COLOURS) + 1) as ChartColour) }))
}

/** The value under `key`, or `null` for a gap. */
export function valueOf(item: ChartItem, key: string): number | null {
  const value = item[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

const plain = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 })

/** A value as a chart writes it unless told otherwise: in full under 10,000, compact (12K) from there. */
export const formatChartValue: ChartFormat = (value) => (Math.abs(value) >= 10_000 ? compact : plain).format(value)

/** Whether every value a chart draws is a whole number, so its axis counts in whole numbers too. */
export const allWhole = (items: ChartItem[], series: Required<ChartSeries>[]) =>
  items.every((item) => series.every((entry) => Number.isInteger(valueOf(item, entry.key) ?? 0)))

/** The smallest and largest of `values`, ignoring gaps; `[0, 0]` for none. */
export function extentOf(values: (number | null)[]): [number, number] {
  const present = values.filter((value): value is number => value !== null)
  return present.length ? [Math.min(...present), Math.max(...present)] : [0, 0]
}

/** What a chart's tooltip lists at `item`: each series' value, written, gaps left out. */
export function readingsAt(item: ChartItem, series: Required<ChartSeries>[], format: ChartFormat): ChartReading[] {
  return series.flatMap((entry) => {
    const value = valueOf(item, entry.key)
    return value === null ? [] : [{ label: entry.label, value: format(value), color: entry.color }]
  })
}

/** A category's label as text, a number one written by `format`. */
export const labelText = (label: string | number, format: ChartFormat) => (typeof label === 'number' ? format(label) : label)

/** A series colour as CSS: its token. */
export const seriesColour = (color: ChartColour) => `var(--editor-chart-${color})`

/**
 * What a chart says to a screen reader: `template` filled with its `label`, how many items, and its least and greatest
 * values; with several series, `seriesTemplate` filled with their names after it.
 */
export function chartSummary(
  template: string,
  seriesTemplate: string,
  label: string,
  items: ChartItem[],
  series: Required<ChartSeries>[],
  format: ChartFormat,
) {
  const [low, high] = extentOf(items.flatMap((item) => series.map((entry) => valueOf(item, entry.key))))
  const said = fillLabel(template, { label, count: String(items.length), low: format(low), high: format(high) })
  return series.length > 1 ? `${said} ${fillLabel(seriesTemplate, { series: series.map((entry) => entry.label).join(', ') })}` : said
}
