import type { BaseOrientation } from '../../../../types/base'
import type { ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'

/** How a category's series sit: side by side, or one on another. */
export type BarChartLayout = 'grouped' | 'stacked'

/** How its bars are filled: each in its series' colour, or a tint of it with only the highlighted category solid. */
export type BarChartTone = 'solid' | 'soft'

export interface BarChartProps {
  label: string
  items?: ChartItem[]
  series?: ChartSeries[]
  orientation?: BaseOrientation
  layout?: BarChartLayout
  format?: ChartFormat
  formatLabel?: ChartFormat
  gridlines?: boolean
  tone?: BarChartTone
  highlight?: number | 'max' | 'none'
  summary?: string
  loading?: boolean
  empty?: string
  ui?: { root?: string; plot?: string; legend?: string; empty?: string }
}
