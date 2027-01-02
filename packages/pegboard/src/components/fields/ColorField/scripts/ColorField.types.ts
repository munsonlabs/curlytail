export interface ColorFieldProps {
  modelValue?: string
  swatches?: string[]
  colorOf?: (value: string) => string
  textOf?: (value: string) => string
  label?: string
  placeholder?: string
  ui?: { root?: string; swatch?: string; text?: string }
}
