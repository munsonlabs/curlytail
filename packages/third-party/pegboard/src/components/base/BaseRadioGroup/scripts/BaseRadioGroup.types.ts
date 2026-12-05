import type { BaseColour, BaseOrientation, BaseSelectValue, BaseSize } from '../../../../types/base'

/** One of a radio group's choices; a string or number alone is its own label and value. */
export interface BaseRadioItem {
  label?: string
  value: BaseSelectValue
  description?: string
  icon?: string
  disabled?: boolean
}

export interface BaseRadioGroupProps {
  items?: (BaseSelectValue | BaseRadioItem)[]
  legend?: string
  orientation?: BaseOrientation
  variant?: 'list' | 'card'
  indicator?: 'start' | 'end' | 'hidden'
  color?: BaseColour
  size?: BaseSize
  disabled?: boolean
  required?: boolean
  name?: string
  ui?: {
    root?: string
    fieldset?: string
    legend?: string
    item?: string
    container?: string
    base?: string
    indicator?: string
    wrapper?: string
    icon?: string
    label?: string
    description?: string
  }
}
