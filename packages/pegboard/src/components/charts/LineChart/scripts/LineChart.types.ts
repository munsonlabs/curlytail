import type { ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'

export interface LineChartProps {
  label: string
  items?: ChartItem[]
  series?: ChartSeries[]
  area?: boolean
  format?: ChartFormat
  formatLabel?: ChartFormat
  gridlines?: boolean
  summary?: string
  loading?: boolean
  empty?: string
  ui?: { root?: string; plot?: string; legend?: string; empty?: string }
}
