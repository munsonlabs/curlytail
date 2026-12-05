import type { ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'

export interface ChartTableProps {
  caption: string
  items: ChartItem[]
  series: ChartSeries[]
  format: ChartFormat
  formatLabel: ChartFormat
}
