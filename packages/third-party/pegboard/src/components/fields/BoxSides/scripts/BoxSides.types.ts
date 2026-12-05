export type BoxSide = 'top' | 'right' | 'bottom' | 'left'

/** Top, right, bottom and left, as CSS orders them. */
export type FourSides = [string, string, string, string]

/** A style as an editor holds it: each property (`padding`, `margin-top`) and its value, unset when undefined. */
export type CssStyle = Record<string, string | undefined>

export interface BoxSidesProps {
  items?: string[]
  nameOf?: (value: string) => string
  ui?: { root?: string; label?: string; input?: string; inner?: string; content?: string }
}
