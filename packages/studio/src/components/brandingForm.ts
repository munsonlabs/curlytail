import type { BrandingParts } from '@curlytail/editor/host'

export type TypedBranding = Required<BrandingParts>

const COLOUR = /^#[0-9a-f]{6}$/i

function luminance(hex: string) {
  const channel = (at: number) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

// What's picked is drawn white on the accent: WCAG asks 4.5 of white text to read easily.
export function accentHint(hex: string) {
  if (!COLOUR.test(hex)) return undefined
  return 1.05 / (luminance(hex) + 0.05) < 4.5 ? 'White text on it is hard to read: a darker shade reads better.' : undefined
}

export function brandingProblems({ name, heading, line, logo, paw, accent }: TypedBranding) {
  const svg = (text: string) => (text.trim() && !/^\s*<svg[\s>]/i.test(text) ? 'Paste an SVG: it starts <svg' : undefined)
  return {
    name: name.length > 60 ? 'At most 60 characters' : undefined,
    heading: heading.length > 120 ? 'At most 120 characters' : undefined,
    line: line.length > 240 ? 'At most 240 characters' : undefined,
    logo: svg(logo),
    paw: svg(paw),
    accent: accent && !COLOUR.test(accent) ? 'A colour, like #244aee' : undefined,
  }
}

export const typedFrom = (branding: BrandingParts = {}): TypedBranding => ({
  name: branding.name ?? '',
  heading: branding.heading ?? '',
  line: branding.line ?? '',
  logo: branding.logo ?? '',
  paw: branding.paw ?? '',
  accent: branding.accent ?? '',
})

// An empty part isn't kept, so the next source shows through.
export const brandingFrom = (typed: TypedBranding): BrandingParts =>
  Object.fromEntries(Object.entries(typed).filter(([, value]) => value.trim())) as BrandingParts
