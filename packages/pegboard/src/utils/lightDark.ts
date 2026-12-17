/**
 * CSS's `light-dark(light, dark)`, a colour for each scheme: split into its halves, made from one colour, and one half
 * changed.
 */

/** `light-dark(light, dark)` as its two halves, split on the comma outside any parentheses; undefined for anything else. */
export function lightDarkParts(value: string | undefined): [string, string] | undefined {
  const inner = /^\s*light-dark\((.*)\)\s*$/s.exec(value ?? '')?.[1]
  if (!inner) return undefined
  let depth = 0
  for (let at = 0; at < inner.length; at++) {
    if (inner[at] === '(') depth++
    else if (inner[at] === ')') depth--
    else if (inner[at] === ',' && depth === 0) return [inner.slice(0, at).trim(), inner.slice(at + 1).trim()]
  }
  return undefined
}

/** A value split into light and dark (both starting as it), or back to one (its light half). */
export const toggleLightDark = (value: string): string => lightDarkParts(value)?.[0] ?? `light-dark(${value}, ${value})`

/** A `light-dark()` value with one half (0 light, 1 dark) set to `next`. */
export function setLightDarkHalf(value: string | undefined, half: 0 | 1, next: string): string {
  const parts = lightDarkParts(value) ?? ['', '']
  parts[half] = next
  return `light-dark(${parts[0]}, ${parts[1]})`
}
