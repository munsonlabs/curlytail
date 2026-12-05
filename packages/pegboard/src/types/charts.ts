/** One of the six chart series colours, `--editor-chart-<n>`. */
export type ChartColour = 1 | 2 | 3 | 4 | 5 | 6

/**
 * A point on a chart's category axis: its `label` (a name, or a number on a line chart's numeric axis), and a value
 * under each series' `key` (`value` for a chart of one series). A value left out or `null` is a gap.
 */
export interface ChartItem {
  label: string | number
  value?: number | null
  [key: string]: string | number | null | undefined
}

/** A series a chart draws: the key its values are under in each item, its name, and its colour, its place by default. */
export interface ChartSeries {
  key: string
  label: string
  color?: ChartColour
}

/** How a chart writes a value: on its axis, in its tooltip, in its table. */
export type ChartFormat = (value: number) => string

/** A legend's entry: a series' name and colour. */
export interface ChartLegendItem {
  label: string
  color: ChartColour
}

/** What a chart's tooltip lists for one category: each series' value there, already written. */
export interface ChartReading {
  label: string
  value: string
  color: ChartColour
}
