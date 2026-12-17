export interface ColourFieldProps {
  modelValue?: string
  swatches?: string[]
  colourOf?: (value: string) => string
  textOf?: (value: string) => string
  label?: string
  placeholder?: string
  ui?: { root?: string; swatch?: string; text?: string }
}
