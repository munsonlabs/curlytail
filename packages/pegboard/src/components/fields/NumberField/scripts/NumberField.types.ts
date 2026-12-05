import type { NumberValue } from '../../../../types/fields'

export interface NumberFieldProps {
  modelValue?: NumberValue
  label: string
  name?: string
  units?: string[]
  min?: number
  max?: number
  step?: number
  placeholder?: string
  allowText?: boolean
  disabled?: boolean
  ui?: { root?: string; label?: string; input?: string }
}
