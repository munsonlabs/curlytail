import type { Size, SizeRange } from '../types'

export const SIZES: readonly SizeRange[] = [
  { size: 'narrow', min: 0, max: 299 },
  { size: 'medium', min: 300, max: 499 },
  { size: 'wide', min: 500, max: null },
]

export const widthToSize = (width: number): Size => (SIZES.findLast((range) => width >= range.min) ?? SIZES[0]!).size
