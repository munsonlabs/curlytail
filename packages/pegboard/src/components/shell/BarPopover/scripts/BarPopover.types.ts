export type PopoverSide = 'top' | 'bottom' | 'left' | 'right'

export interface BarPopoverProps {
  icon: string
  label: string
  tip?: string
  kbds?: string[]
  active?: boolean
  side?: PopoverSide
  dot?: boolean
  width?: string
  ui?: { button?: string; content?: string }
}
