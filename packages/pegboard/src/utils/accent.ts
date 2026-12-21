import { formatColour, parseColour } from './colour'
import type { Rgb } from '../types/fields'

/** An accent as each scheme draws it: its colour (`--editor-primary`) and its faint tint (`--editor-primary-soft`). */
export interface AccentShades {
  light: { primary: string; soft: string }
  dark: { primary: string; soft: string }
}

interface Hsl {
  h: number
  s: number
  l: number
}

// What each scheme draws an accent on (its surface and field), what's written on it, how faint its soft tint is, and
// which way it moves to read: `schemes.css`'s values, which a spec holds these to.
export const ACCENT_SCHEMES = {
  light: { places: ['#ffffff', '#f3f3f3'], onIt: '#ffffff', soft: 0.1, step: -0.01 },
  dark: { places: ['#111111', '#1f1f1f'], onIt: '#111111', soft: 0.16, step: 0.01 },
} as const

type Scheme = (typeof ACCENT_SCHEMES)[keyof typeof ACCENT_SCHEMES]

const READS = 4.5
const TINTS = [0, 0.1, 0.15]

const linear = (channel: number) => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}
const luminance = ({ r, g, b }: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)

function contrast(one: Rgb, other: Rgb): number {
  const [lighter, darker] = [luminance(one), luminance(other)].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

const tint = (colour: Rgb, alpha: number, over: Rgb): Rgb => ({
  r: colour.r * alpha + over.r * (1 - alpha),
  g: colour.g * alpha + over.g * (1 - alpha),
  b: colour.b * alpha + over.b * (1 - alpha),
})

function toHsl({ r, g, b }: Rgb): Hsl {
  const [rr, gg, bb] = [r, g, b].map((channel) => channel / 255)
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const l = (max + min) / 2
  const range = max - min
  if (!range) return { h: 0, s: 0, l }
  const s = range / (1 - Math.abs(2 * l - 1))
  let h = max === rr ? ((gg - bb) / range) % 6 : max === gg ? (bb - rr) / range + 2 : (rr - gg) / range + 4
  h = (h * 60 + 360) % 360
  return { h, s, l }
}

function fromHsl({ h, s, l }: Hsl): Rgb {
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const at = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round((l - (chroma / 2) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255)
  }
  return { r: at(0), g: at(8), b: at(4) }
}

/** Whether `colour` reads in `scheme`: on its surfaces and fields and its own tints over them, and what's written on it. */
function readsIn(colour: Rgb, scheme: Scheme): boolean {
  const places = scheme.places.map((place) => parseColour(place)!)
  const onTints = places.every((place) => TINTS.every((alpha) => contrast(colour, tint(colour, alpha, place)) >= READS))
  return onTints && contrast(parseColour(scheme.onIt)!, colour) >= READS
}

/** `colour`, its hue and saturation kept, made darker or lighter, a step at a time, until it reads in `scheme`. */
function readableIn(colour: Rgb, scheme: Scheme): Rgb {
  const hsl = toHsl(colour)
  let shade = colour
  while (!readsIn(shade, scheme) && hsl.l > 0 && hsl.l < 1) {
    hsl.l = Math.min(1, Math.max(0, hsl.l + scheme.step))
    shade = fromHsl(hsl)
  }
  return shade
}

function shadeIn(colour: Rgb, scheme: Scheme) {
  const { r, g, b } = readableIn(colour, scheme)
  const primary = { r, g, b }
  return { primary: formatColour(primary), soft: formatColour({ ...primary, a: scheme.soft }) }
}

/**
 * An app's accent as each scheme draws it, kept as it is where it already reads at 4.5:1 (on the surfaces and fields,
 * on its own 10% and 15% tints over them, and with what's written on it), else darker for light and lighter for dark
 * until it does. Undefined for what isn't a hex or `rgb()` colour.
 */
export function accentShades(accent: string): AccentShades | undefined {
  const colour = parseColour(accent)
  if (!colour) return undefined
  return { light: shadeIn(colour, ACCENT_SCHEMES.light), dark: shadeIn(colour, ACCENT_SCHEMES.dark) }
}
