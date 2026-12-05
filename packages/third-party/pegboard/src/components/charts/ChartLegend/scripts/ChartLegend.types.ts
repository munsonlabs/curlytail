import type { ChartLegendItem } from '../../../../types/charts'

/** How a legend keys each series: a square for bars and areas, a short line for lines. */
export type ChartLegendMark = 'square' | 'line'

export interface ChartLegendProps {
  items: ChartLegendItem[]
  mark?: ChartLegendMark
  label?: string
  ui?: { root?: string; item?: string; key?: string; label?: string }
}
