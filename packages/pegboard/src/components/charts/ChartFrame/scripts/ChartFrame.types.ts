import type { ChartFormat, ChartItem, ChartSeries } from '../../../../types/charts'
import type { ChartLegendMark } from '../../ChartLegend/scripts/ChartLegend.types'
import type { ChartTooltipProps } from '../../ChartTooltip/scripts/ChartTooltip.types'

export interface ChartFrameProps {
  label: string
  summary: string
  items: ChartItem[]
  series: Required<ChartSeries>[]
  format: ChartFormat
  formatLabel: ChartFormat
  legendMark: ChartLegendMark
  loading?: boolean
  empty?: string
  tooltip?: Omit<ChartTooltipProps, 'ui'> | null
  ui?: { root?: string; plot?: string; legend?: string; empty?: string }
}
