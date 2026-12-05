import type { CardVariant } from '../../Card/scripts/Card.types'

/** Which way a number went. */
export type StatTileDirection = 'up' | 'down' | 'flat'

/** How a number changed: by how much, as it's written (`12%`), which way, and which way is good (`up` unless it's a cost). */
export interface StatTileChange {
  value: string
  direction: StatTileDirection
  good?: 'up' | 'down'
}

/** Where a stat tile's chart sits: under its number, or beside it. */
export type StatTileChart = 'below' | 'side'

/** How a change is drawn: in a soft badge of its colour, or as coloured words. */
export type StatTileChangeStyle = 'badge' | 'text'

/** How a row of tiles sits: each its own surface, or all of them in one, a hairline between. */
export type StatGridVariant = 'separate' | 'joined'

export interface StatTileProps {
  label: string
  value: string | number
  change?: StatTileChange
  comparison?: string
  icon?: string
  chart?: StatTileChart
  changeStyle?: StatTileChangeStyle
  variant?: CardVariant
  ui?: {
    root?: string
    header?: string
    label?: string
    icon?: string
    value?: string
    change?: string
    changeIcon?: string
    comparison?: string
    chart?: string
  }
}

export interface StatGridProps {
  min?: string
  variant?: StatGridVariant
}
