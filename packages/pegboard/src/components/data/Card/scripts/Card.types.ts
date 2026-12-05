import type { BaseColour } from '../../../../types/base'

export type CardVariant = 'outline' | 'subtle' | 'raised' | 'plain'

/** The colour of a card's icon tile: a base colour, or the AI's teal. */
export type CardIconColour = BaseColour | 'ai'

export interface CardProps {
  title?: string
  description?: string
  icon?: string
  color?: CardIconColour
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
