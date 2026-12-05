import type { Hsv, Rgb, Rgba } from '../types/fields'

/**
 * Colours as an editor handles them: a CSS colour read into red, green, blue and alpha, moved through hue,
 * saturation and value for a picker, and written back as CSS. Only the forms a picker writes and a theme
 * usually holds are read (hex, `rgb()`, `rgba()`); anything else (a token, `light-dark()`, a name) isn't a
 * colour here, and the picker starts from white.
 */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const RGB = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i

/** `{ r, g, b, a }` (0–255, alpha 0–1) from a hex or rgb colour; undefined for anything else. */
export function parseColour(value: string | null | undefined): Rgba | undefined {
  const text = String(value ?? '').trim()
  const hex = HEX.exec(text)?.[1]
  if (hex) {
    const full = hex.length <= 4 ? hex.replace(/./g, '$&$&') : hex
    const byte = (i: number) => parseInt(full.slice(i, i + 2), 16)
    return { r: byte(0), g: byte(2), b: byte(4), a: full.length === 8 ? Math.round((byte(6) / 255) * 100) / 100 : 1 }
  }
  const rgb = RGB.exec(text)
  if (!rgb) return undefined
  const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4])
  return { r: clamp(+rgb[1], 0, 255), g: clamp(+rgb[2], 0, 255), b: clamp(+rgb[3], 0, 255), a: clamp(alpha, 0, 1) }
}

/** A colour as CSS: `#rrggbb` when opaque, `rgba(r, g, b, a)` when not. */
export function formatColour({ r, g, b, a = 1 }: Rgb & { a?: number }): string {
  const byte = (n: number) => Math.round(clamp(n, 0, 255))
  if (a >= 1) return `#${[r, g, b].map((n) => byte(n).toString(16).padStart(2, '0')).join('')}`
  return `rgba(${byte(r)}, ${byte(g)}, ${byte(b)}, ${Math.round(clamp(a, 0, 1) * 100) / 100})`
}

/** Hue (0–360), saturation and value (0–1) from red, green and blue: where a picker's pad and slider sit. */
export function toHsv({ r, g, b }: Rgb): Hsv {
  const [rr, gg, bb] = [r, g, b].map((n) => n / 255)
  const max = Math.max(rr, gg, bb)
  const range = max - Math.min(rr, gg, bb)
  let h = 0
  if (range) {
    if (max === rr) h = ((gg - bb) / range) % 6
    else if (max === gg) h = (bb - rr) / range + 2
    else h = (rr - gg) / range + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? range / max : 0, v: max }
}

/** Red, green and blue (0–255) from hue, saturation and value. */
export function fromHsv({ h, s, v }: Hsv): Rgb {
  const at = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return { r: at(5), g: at(3), b: at(1) }
}
