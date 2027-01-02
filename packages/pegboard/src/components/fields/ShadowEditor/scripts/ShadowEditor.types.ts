/** One layer of a `box-shadow`, its lengths as CSS writes them (`4px`). */
export interface ShadowLayer {
  inset: boolean
  x: string
  y: string
  blur: string
  spread: string
  color: string
}

export interface ShadowEditorProps {
  modelValue?: string
  units?: string[]
  swatches?: string[]
  colorOf?: (value: string) => string
  ui?: { root?: string; problem?: string }
}
