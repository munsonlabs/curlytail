export interface SegmentedItem {
  value: string
  label: string
  icon?: string
  dot?: boolean
}

export interface EditorSegmentedProps {
  items: SegmentedItem[]
  label: string
  size?: 'sm' | 'md'
  disabled?: boolean
  fill?: boolean
  iconsOnly?: boolean
  ui?: { root?: string; item?: string; itemIcon?: string; itemDot?: string }
}
