/** One layer of a `box-shadow`, its lengths as CSS writes them (`4px`). */
export interface ShadowLayer {
  inset: boolean
  x: string
  y: string
  blur: string
  spread: string
  colour: string
}

export interface ShadowEditorProps {
  modelValue?: string
  units?: string[]
  swatches?: string[]
  colourOf?: (value: string) => string
  ui?: { root?: string; problem?: string }
}
