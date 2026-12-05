/** A gradient's colour at a place along it, a percentage. */
export interface GradientStop {
  colour: string
  position: number
}

/** `angle` in degrees is a linear one's; `shape` is what a radial one starts with (`circle`, `ellipse at top`). */
export interface Gradient {
  type: 'linear' | 'radial'
  angle: number
  shape: string
  stops: GradientStop[]
}

export interface GradientEditorProps {
  modelValue?: string
  swatches?: string[]
  colourOf?: (value: string) => string
  ui?: { root?: string; preview?: string; stops?: string; stop?: string; problem?: string }
}
