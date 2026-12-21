import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { ACCENT_SCHEMES, accentShades } from '@/utils/accent'

// Read from disk: the specs load stylesheets empty.
const SHEET = readFileSync(resolve(import.meta.dirname, '../../src/styles/schemes.css'), 'utf8')
const tokensOf = (selector: string) => {
  const block = SHEET.slice(SHEET.indexOf(`${selector} {`)).split('}')[0]
  return Object.fromEntries([...block.matchAll(/--editor-([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, hex]) => [name, hex]))
}
const TOKENS = { light: tokensOf(':root,\n.light'), dark: tokensOf('.dark') }

type Colour = [number, number, number]
const channels = (hex: string): Colour => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as Colour
const linear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
const luminance = ([red, green, blue]: Colour) => 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
const contrast = (one: Colour, other: Colour) => {
  const [lighter, darker] = [luminance(one), luminance(other)].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}
const tint = (colour: Colour, alpha: number, over: Colour) => colour.map((channel, at) => channel * alpha + over[at]! * (1 - alpha)) as Colour

describe('An app’s accent, as each scheme draws it', () => {
  it.each(Object.keys(ACCENT_SCHEMES) as (keyof typeof ACCENT_SCHEMES)[])('is drawn on the %s scheme’s own surface and field', (scheme) => {
    const { places, onIt } = ACCENT_SCHEMES[scheme]
    expect(places).toEqual([TOKENS[scheme].surface, TOKENS[scheme].field])
    expect(onIt).toBe(TOKENS[scheme]['text-inverted'])
  })

  it('is kept as it is where it already reads, as pegboard’s own blue does', () => {
    expect(accentShades(TOKENS.light.primary!)!.light.primary).toBe(TOKENS.light.primary)
    expect(accentShades(TOKENS.dark.primary!)!.dark.primary).toBe(TOKENS.dark.primary)
  })

  it.each(['#d9480f', '#0f9d8a', '#ffd400', '#1a1a1a', '#f4f4f4', '#7c3aed', 'rgb(0 160 255)'])(
    'reads at 4.5:1 in both schemes from %s: on the surfaces and fields, on its 10% and 15% tints, and under what’s written on it',
    (accent) => {
      const shades = accentShades(accent)!
      for (const scheme of ['light', 'dark'] as const) {
        const shade = channels(shades[scheme].primary)
        const { places, onIt } = ACCENT_SCHEMES[scheme]
        for (const place of places) {
          for (const alpha of [0, 0.1, 0.15]) {
            expect(contrast(shade, tint(shade, alpha, channels(place))), `${scheme} on ${alpha} over ${place}`).toBeGreaterThanOrEqual(4.5)
          }
        }
        expect(contrast(channels(onIt), shade)).toBeGreaterThanOrEqual(4.5)
      }
    },
  )

  it('keeps its hue, a shade darker where it’s too light to read, with a faint tint of each shade', () => {
    const shades = accentShades('#10ab96')!
    expect(luminance(channels(shades.light.primary))).toBeLessThan(luminance(channels('#10ab96')))
    expect(shades.dark.primary).toBe('#10ab96')
    const [red, green, blue] = channels(shades.light.primary)
    expect(green).toBeGreaterThan(blue)
    expect(blue).toBeGreaterThan(red)
    expect(shades.light.soft).toMatch(/^rgba\(\d+, \d+, \d+, 0\.1\)$/)
    expect(shades.dark.soft).toBe('rgba(16, 171, 150, 0.16)')
  })

  it('is nothing for what isn’t a colour it reads', () => {
    expect(accentShades('teal')).toBeUndefined()
    expect(accentShades('')).toBeUndefined()
  })
})
