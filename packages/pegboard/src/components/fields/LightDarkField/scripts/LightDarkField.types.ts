export interface LightDarkFieldProps {
  modelValue?: string
  label: string
  swatches?: string[]
  colourOf?: (value: string) => string
  textOf?: (value: string) => string
  placeholder?: string
  start?: string
  ui?: { root?: string; values?: string; half?: string; mode?: string }
}
