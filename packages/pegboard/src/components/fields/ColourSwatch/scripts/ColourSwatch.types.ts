export interface ColourSwatchProps {
  modelValue?: string
  swatches?: string[]
  colourOf?: (value: string) => string
  label?: string
  nameOf?: (value: string) => string
  ui?: { swatch?: string }
}
