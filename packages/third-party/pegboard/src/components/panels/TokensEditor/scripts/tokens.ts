import { readNumber } from '../../../../utils/typedNumber'
import type { Token, TokenFont, TokenGroup, TokenGroupRule, TokenKind } from './TokensEditor.types'

/**
 * A theme's tokens as `TokensEditor` shows them: what kind of value each is (so it gets the field that fits), the
 * groups they're listed in, and the font stacks a font token is offered.
 */

const COLOUR = /^(#|rgba?\(|hsla?\(|hwb\(|oklch\(|oklab\(|lab\(|lch\(|color\(|light-dark\()/i
const FONT_NAME = /(^|-)font(-family)?$|^font-(heading|body|display|mono|sans|serif)$/

/**
 * What kind of value a token is: its own `kind`, else a colour or a gradient by its value, a shadow or a font by its
 * name (`shadow-md`, `font-heading`), a size by a value that's a number (`12px`), and text for anything else.
 */
export function tokenKind(token: Token, value?: string): TokenKind {
  if (token.kind) return token.kind
  const text = String(value ?? '').trim()
  if (COLOUR.test(text)) return 'colour'
  if (/gradient\(/.test(text)) return 'gradient'
  if (/shadow/.test(token.name)) return 'shadow'
  if (FONT_NAME.test(token.name)) return 'font'
  if (readNumber(text)) return 'size'
  return 'text'
}

/** Tokens by their own `group`, in the order the groups first come; those with none last, under `Other`. */
function byOwnGroup(tokens: Token[]): TokenGroup[] {
  const groups = new Map<string, Token[]>()
  for (const token of tokens) {
    const label = token.group ?? ''
    groups.set(label, [...(groups.get(label) ?? []), token])
  }
  const ungrouped = groups.get('')
  groups.delete('')
  const listed = [...groups].map(([label, list]) => ({ label, tokens: list }))
  // With no group anywhere, one list with no heading.
  if (ungrouped) listed.push({ label: listed.length ? 'Other' : '', tokens: ungrouped })
  return listed
}

/**
 * `tokens` in groups: each in the first of `rules` whose `test` takes it, any none takes under `Other`, and no group
 * that's empty. Without `rules`, by each token's own `group`.
 */
export function groupTokens(tokens: Token[], rules: TokenGroupRule[] = []): TokenGroup[] {
  if (!rules.length) return byOwnGroup(tokens).filter((group) => group.tokens.length)
  const taken = new Set<Token>()
  const grouped = rules.map((rule) => {
    const list = tokens.filter((token) => !taken.has(token) && rule.test(token))
    list.forEach((token) => taken.add(token))
    return { label: rule.label, tokens: list }
  })
  grouped.push({ label: 'Other', tokens: tokens.filter((token) => !taken.has(token)) })
  return grouped.filter((group) => group.tokens.length)
}

const unquoted = (family: string) => family.trim().replace(/^["']|["']$/g, '')

/**
 * A font token's value with `family` first: before the stack it has now (without that family, if it was in it), else
 * before `fallback`. `"Inter", system-ui, sans-serif`.
 */
export function fontStack(family: string, current?: string, fallback = 'system-ui, sans-serif'): string {
  const rest = String(current ?? '')
    .split(',')
    .map((each) => each.trim())
    .filter((each) => each && each !== 'inherit' && unquoted(each).toLowerCase() !== family.toLowerCase())
  return [`"${family}"`, ...(rest.length ? rest : [fallback])].join(', ')
}

/**
 * The stacks a font token is offered: each of `fonts` (a name, put before what it has now; or `{ name, stack }`, as it
 * is).
 */
export const fontStacks = (fonts: TokenFont[], current?: string, fallback?: string): string[] =>
  fonts.map((font) => (typeof font === 'string' ? fontStack(font, current, fallback) : font.stack))
