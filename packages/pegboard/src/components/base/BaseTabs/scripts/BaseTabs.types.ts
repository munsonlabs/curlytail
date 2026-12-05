import type { BaseColour, BaseOrientation, BaseSize } from '../../../../types/base'

/** A tab: what it's called, and the value that picks it; its panel is the slot of the same name. */
export interface BaseTabsItem {
  value: string
  label: string
  icon?: string
  disabled?: boolean
}

export interface BaseTabsProps {
  items: BaseTabsItem[]
  color?: BaseColour
  variant?: 'pill' | 'link'
  orientation?: BaseOrientation
  size?: BaseSize
  content?: boolean
  label?: string
  ui?: { root?: string; list?: string; indicator?: string; trigger?: string; leadingIcon?: string; label?: string; content?: string }
}
