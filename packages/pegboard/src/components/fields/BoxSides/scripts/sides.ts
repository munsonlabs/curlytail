/**
 * A box's four sides (padding, margin), as CSS writes them: a shorthand of one to four values, and longhands
 * (`margin-top`) over it. Read into top, right, bottom and left, and written back as the shortest shorthand.
 */
import type { BoxSide, CssStyle, FourSides } from './BoxSides.types'

export const SIDES: BoxSide[] = ['top', 'right', 'bottom', 'left']

/** A value's parts, split on spaces outside brackets: `0 var(--inset)`, `calc(1px + 2px) 0`. */
function parts(value: string | null | undefined): string[] {
  const out: string[] = []
  let depth = 0
  let part = ''
  for (const char of String(value ?? '').trim()) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (/\s/.test(char) && depth === 0) {
      if (part) out.push(part)
      part = ''
    } else part += char
  }
  if (part) out.push(part)
  return out
}

/** `[top, right, bottom, left]` from a shorthand of one to four values; empty strings for none. */
export function splitSides(value: string | null | undefined): FourSides {
  const [top, right = top, bottom = top, left = right] = parts(value)
  return top === undefined ? ['', '', '', ''] : [top, right, bottom, left]
}

/** The shortest shorthand for four sides; a side left empty is `0`, and none at all is nothing. */
export function joinSides(sides: string[]): string {
  if (sides.every((side) => !side)) return ''
  const [top, right, bottom, left] = sides.map((side) => side || '0')
  if (top === right && right === bottom && bottom === left) return top
  if (top === bottom && right === left) return `${top} ${right}`
  if (right === left) return `${top} ${right} ${bottom}`
  return `${top} ${right} ${bottom} ${left}`
}

/** A style's four sides of `property` (`padding`): its shorthand, with any longhand (`padding-top`) over it. */
export function sidesOf(style: CssStyle | null | undefined, property: string): string[] {
  return splitSides(style?.[property]).map((value, index) => style?.[`${property}-${SIDES[index]}`] ?? value)
}

/**
 * What to set on a style for one side of `property` changed to `value`: the whole shorthand, and its
 * longhands gone (they're in it now), so the style says each side once.
 */
export function sideChange(style: CssStyle | null | undefined, property: string, side: BoxSide, value: string): CssStyle {
  const sides = sidesOf(style, property)
  sides[SIDES.indexOf(side)] = value
  return {
    [property]: joinSides(sides) || undefined,
    ...Object.fromEntries(SIDES.map((each) => [`${property}-${each}`, undefined])),
  }
}
