import type { ChartReading } from '../../../../types/charts'

export interface ChartTooltipProps {
  title: string
  items: ChartReading[]
  /** Where it points, in px from the chart's plot's corner. */
  x: number
  y: number
  /** Which side of `x` it opens on: `start` to the left. */
  side?: 'start' | 'end'
  ui?: { root?: string; title?: string; item?: string; key?: string; value?: string; label?: string }
}
