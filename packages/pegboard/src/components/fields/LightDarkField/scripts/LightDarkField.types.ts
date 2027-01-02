export interface LightDarkFieldProps {
  modelValue?: string
  label: string
  swatches?: string[]
  colorOf?: (value: string) => string
  textOf?: (value: string) => string
  placeholder?: string
  start?: string
  ui?: { root?: string; values?: string; half?: string; mode?: string }
}
