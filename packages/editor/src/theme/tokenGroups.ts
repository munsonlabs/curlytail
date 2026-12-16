import type { Kit } from '@curlytail/core'
import { tokens as curlytailTokens } from '@curlytail/core'
import { tokenKind } from '@curlytail/pegboard'
import type { Token, TokenGroupRule, TokenKind } from '@curlytail/pegboard'

const COLOURS = new Set([
  'bg',
  'surface',
  'text',
  'muted',
  'accent',
  'accent-contrast',
  'border',
  'alert',
  'success',
  'link',
  'rating',
  'kicker-color',
])
const FONTS: Record<string, string> = { font: 'system-ui, sans-serif', 'font-heading': 'Georgia, serif' }

const GROUPS: TokenGroupRule[] = [
  { label: 'Colours', test: (token) => COLOURS.has(token.name) || token.name.endsWith('-bg') },
  { label: 'Card and Box', test: (token) => /^(card|box)-/.test(token.name) },
  { label: 'Type', test: (token) => /^(font|text-|weight-|title-|subtitle-|body-|caption-|kicker-)/.test(token.name) },
  { label: 'Space', test: (token) => /^(space-|gap$|padding$)/.test(token.name) },
  { label: 'Shape', test: (token) => /^(radius|shadow|image-|button-)/.test(token.name) },
]

export const tokensOf = (kit: Kit): Token[] =>
  [...curlytailTokens, ...kit.tokens].map(({ name, default: value, description }) => ({
    name,
    default: value,
    description,
    ...(FONTS[name] && { fallback: FONTS[name] }),
  }))

export function tokenGroups(kit: Kit): TokenGroupRule[] {
  const own = new Set(kit.tokens.map((token) => token.name))
  return [{ label: 'The kit’s own', test: (token) => own.has(token.name) }, ...GROUPS]
}

export function tokenKindOf(token: Token, value?: string): TokenKind {
  if (COLOURS.has(token.name) || token.name.endsWith('-bg')) return 'colour'
  if (FONTS[token.name]) return 'font'
  const kind = tokenKind(token, value)
  return kind === 'font' ? 'text' : kind
}
