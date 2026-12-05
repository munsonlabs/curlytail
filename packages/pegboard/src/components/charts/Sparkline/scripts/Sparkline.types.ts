import type { ChartColour, ChartFormat } from '../../../../types/charts'

/** A sparkline drawn as a line alone, or with the area under it washed in its colour. */
export type SparklineVariant = 'line' | 'area'

export interface SparklineProps {
  values: number[]
  variant?: SparklineVariant
  dot?: boolean
  color?: ChartColour
  label?: string
  format?: ChartFormat
  ui?: { root?: string; line?: string; area?: string; dot?: string }
}
