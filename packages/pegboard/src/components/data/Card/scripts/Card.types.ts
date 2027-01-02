import type { BaseColor } from '../../../../types/base'

export type CardVariant = 'outline' | 'subtle' | 'raised' | 'plain'

/** The color of a card's icon tile: a base color, or the AI's teal. */
export type CardIconColor = BaseColor | 'ai'

export interface CardProps {
  title?: string
  description?: string
  icon?: string
  color?: CardIconColor
  as?: string
  variant?: CardVariant
  selected?: boolean
  ui?: {
    root?: string
    header?: string
    icon?: string
    leadingIcon?: string
    wrapper?: string
    title?: string
    description?: string
    actions?: string
    body?: string
    footer?: string
  }
}
