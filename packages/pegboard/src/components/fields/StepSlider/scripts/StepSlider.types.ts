export interface StepSliderProps {
  modelValue?: string
  steps: string[]
  nameOf?: (value: string) => string
  label?: string
  ui?: { root?: string; slider?: string; value?: string }
}
