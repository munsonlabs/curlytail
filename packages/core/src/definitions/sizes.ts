import type { Size, SizeRange } from '../types'

// Widest first, each from the width it starts at, so a width takes the first it reaches.
const WIDGET_SIZES: readonly [Size, number][] = [
  ['wide', 500],
  ['medium', 300],
  ['narrow', 0],
]

export const SIZES: readonly SizeRange[] = WIDGET_SIZES.map(([size, min], i): SizeRange => {
  const wider = WIDGET_SIZES[i - 1]
  return { size, min, max: wider ? wider[1] - 1 : null }
}).reverse()

export function widthToSize(width: number): Size {
  const [size] = WIDGET_SIZES.find(([, min]) => width >= min) ?? WIDGET_SIZES[WIDGET_SIZES.length - 1]!
  return size
}
