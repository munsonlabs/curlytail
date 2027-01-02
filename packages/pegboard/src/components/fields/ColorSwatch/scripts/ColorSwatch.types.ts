export interface ColorSwatchProps {
  modelValue?: string
  swatches?: string[]
  colorOf?: (value: string) => string
  label?: string
  nameOf?: (value: string) => string
  ui?: { swatch?: string }
}
