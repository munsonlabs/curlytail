import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'

// Read from disk: the specs load stylesheets empty.
const SHEET = readFileSync(resolve(import.meta.dirname, '../../src/styles/schemes.css'), 'utf8')

type Colour = [number, number, number]

/** A scheme's solid colours, by token (`surface` for `--editor-surface`), from the block its selector opens. */
function tokensOf(selector: string) {
  const block = SHEET.slice(SHEET.indexOf(`${selector} {`)).split('}')[0]
  return Object.fromEntries([...block.matchAll(/--editor-([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, hex]) => [name, hex]))
}

const SCHEMES = { light: tokensOf(':root,\n.light'), dark: tokensOf('.dark') }

const channels = (hex: string): Colour => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as Colour
const linear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
const luminance = ([red, green, blue]: Colour) => 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)

function contrast(text: Colour, background: Colour) {
  const [lighter, darker] = [luminance(text), luminance(background)].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

/** `colour` at `alpha` drawn over `background`: what `color-mix(in oklab, colour N%, transparent)` shows. */
const tint = (colour: Colour, alpha: number, background: Colour) =>
  colour.map((channel, index) => channel * alpha + background[index] * (1 - alpha)) as Colour

const TONES = ['primary', 'info', 'success', 'warning', 'error']
const PLACES = ['surface', 'field']
const CHART_SERIES = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6']

describe.each(Object.entries(SCHEMES))('The %s scheme’s words read at 4.5:1', (_, tokens) => {
  const colour = (name: string) => channels(tokens[name])
  // A tone's tints are mixed from its own fill (`--editor-warning-fill`) where it has one, from the tone where not.
  const fillOf = (tone: string) => colour(tokens[`${tone}-fill`] ? `${tone}-fill` : tone)

  it.each(TONES)('in %s, on the surfaces and fields, and on its 10% and 15% tints over them', (tone) => {
    for (const place of PLACES) {
      for (const alpha of [0, 0.1, 0.15]) {
        expect(contrast(colour(tone), tint(fillOf(tone), alpha, colour(place))), `${tone} on ${alpha * 100}% over ${place}`).toBeGreaterThanOrEqual(
          4.5,
        )
      }
    }
  })

  it('in warning, on tints of its own lighter fill, not of itself', () => {
    expect(tokens['warning-fill']).toBeDefined()
    expect(luminance(colour('warning-fill'))).toBeGreaterThan(luminance(colour('warning')))
  })

  it.each(TONES)('written on %s', (tone) => {
    expect(contrast(colour('text-inverted'), colour(tone))).toBeGreaterThanOrEqual(4.5)
  })

  it('in warning, on CanvasHint’s tint and a soft button on it', () => {
    const hint = tint(fillOf('warning'), 0.15, colour('surface'))
    expect(contrast(colour('warning'), hint)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(colour('warning'), tint(fillOf('warning'), 0.1, hint))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['text', 'text-muted'])('in %s, on the stage, where an inset dashboard’s sidebar is', (name) => {
    expect(contrast(colour(name), colour('stage'))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['text-muted', 'placeholder'])('in %s, on the surfaces and fields, hovered too', (name) => {
    for (const place of [...PLACES, 'field-hover']) {
      expect(contrast(colour(name), colour(place)), `${name} on ${place}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe.each(Object.entries(SCHEMES))('The %s scheme’s controls’ edges read at 3:1, as graphics', (_, tokens) => {
  it.each(PLACES)('a checkbox’s or a radio’s, on %s', (place) => {
    expect(contrast(channels(tokens['border-control']), channels(tokens[place]))).toBeGreaterThanOrEqual(3)
  })
})

describe.each(Object.entries(SCHEMES))('The %s scheme’s chart series read at 3:1, as graphics', (_, tokens) => {
  it.each(CHART_SERIES)('%s, on the surfaces and fields', (series) => {
    for (const place of PLACES) {
      expect(contrast(channels(tokens[series]), channels(tokens[place])), `${series} on ${place}`).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('The AI’s teal, the same in every scheme', () => {
  const sheet = readFileSync(resolve(import.meta.dirname, '../../src/styles/tokens.css'), 'utf8')
  const token = (name: string) => channels(sheet.match(new RegExp(`--editor-${name}: (#[0-9a-f]{6});`))![1])

  it('has what’s written on it read at 4.5:1', () => {
    expect(contrast(token('text-on-ai'), token('ai'))).toBeGreaterThanOrEqual(4.5)
  })
})
