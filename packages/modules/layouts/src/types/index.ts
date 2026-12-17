import type { FillWidget, LayoutDefinition } from '@curlytail/core'

export interface EditedLayout {
  layout: LayoutDefinition
  id: string
}

export type SlotField = 'span' | 'rows' | 'fill' | 'pin' | 'widget' | 'variant' | 'hidden'

export type SizeField = 'span' | 'rows'

export type BandProperty = 'background' | 'color' | 'padding' | 'border-radius'

export type FillEntry = Pick<FillWidget, 'widget' | 'variant'> | 'any'

export interface Step {
  label: string
  value: string
}
