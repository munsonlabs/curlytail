/** A number as a design tool's field holds it: `12px` is `{ number: 12, unit: 'px' }`. */
export interface UnitNumber {
  number: number
  unit: string
}

/** What a number field is given and gives: a number, or a number and its unit as one string (`12px`). */
export type NumberValue = string | number

/** How a change is kept in an undo history: `record: false` joins it to the step before (a drag's later moves). */
export interface ChangeOptions {
  record?: boolean
}

/** Red, green and blue, 0–255. */
export interface Rgb {
  r: number
  g: number
  b: number
}

/** With alpha, 0–1. */
export interface Rgba extends Rgb {
  a: number
}

/** Hue (0–360), saturation and value (0–1): where a picker's pad and slider sit. */
export interface Hsv {
  h: number
  s: number
  v: number
}

/** An image to pick: `file`, when there is one, is what tells two apart. */
export interface PickedImage {
  name: string
  url: string
  file?: string
}
