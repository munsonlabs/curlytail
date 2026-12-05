import type { DragAxis } from '../../../../../types/drag'

export interface DragHandleProps {
  axis: DragAxis
  label?: string
  step?: number
  value?: number
  min?: number
  max?: number
}
