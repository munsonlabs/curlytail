import { builtinTokens } from '@curlytail/core'
import type { BlockSpec, Kit, Token, TokenValues, TreeNode } from '@curlytail/core'

const valueOf = (name: string) => `var(--w-${name})`
const nameOf = (value: string) => value.slice('var(--w-'.length, -1)

const COLOR_NAME = /(color|color|background|fill|stroke|-bg|-text|-border|-ring|-link|^link)$|^background|^border-color$/i
const COLOR_TOKENS = new Set(['bg', 'surface', 'text', 'muted', 'accent', 'accent-contrast', 'border', 'alert', 'success', 'link'])

export const isColor = (property: string): boolean => COLOR_NAME.test(property)

const FITS: [RegExp, (name: string) => boolean][] = [
  [/^(padding|margin|gap)|-padding$|-gap$/, (name) => name.startsWith('space-') || name === 'gap' || name === 'padding'],
  [/radius$/, (name) => name.includes('radius')],
  [/shadow$/, (name) => name.includes('shadow')],
  [/^font-size$|-size$/, (name) => /^text-|-size$/.test(name)],
  [/^font-weight$|-weight$/, (name) => /^weight-|-weight$/.test(name)],
  [/^font-family$|-font$/, (name) => /^font|-font$/.test(name)],
]
const fitFor = (property: string) => FITS.find(([pattern]) => pattern.test(property))?.[1]

const allTokens = (kit: Kit | undefined): Token[] => [...builtinTokens, ...(kit?.tokens ?? [])]

// The theme's colors for a color, the builtinTokens that fit anything else, none where none would: Curlytail's own, then the kit's.
export function tokensFor(property: string, kit?: Kit): string[] {
  const names = allTokens(kit).map((token) => token.name)
  if (isColor(property)) return names.filter((name) => COLOR_TOKENS.has(name) || isColor(name)).map(valueOf)
  const fits = fitFor(property)
  return fits ? names.filter(fits).map(valueOf) : []
}

// A color never steps: it has no order.
function scaleFor(property: string): string[] | undefined {
  if (isColor(property)) return undefined
  const fits = fitFor(property)
  return (
    fits &&
    builtinTokens
      .map((token) => token.name)
      .filter(fits)
      .map(valueOf)
  )
}

const LENGTH = /^(-?\d*\.?\d+)([a-z%]*)$/

export const canScrub = (property: string, value: unknown): boolean =>
  !!scaleFor(property)?.includes(String(value ?? '').trim()) || LENGTH.test(String(value ?? '').trim())

// The next token along its scale, or a number a pixel on (a twentieth, for an opacity); nothing when it can't step.
export function stepStyle(property: string, value: unknown, steps: number): string | undefined {
  const scale = scaleFor(property)
  const current = String(value ?? '').trim()
  if (scale?.includes(current)) return scale[Math.min(scale.length - 1, Math.max(0, scale.indexOf(current) + steps))]
  const [, number, unit = ''] = current.match(LENGTH) ?? []
  if (number === undefined) return undefined
  const step = !unit && property === 'opacity' ? 0.05 : 1
  return `${Math.round((Number(number) + steps * step) * 100) / 100}${unit}`
}

// A token's color as the library's look has it, else its default; anything else is the color itself.
export function swatchFor(value: string, kit?: Kit, vars?: TokenValues): string {
  if (!value.startsWith('var(--w-')) return value
  const name = nameOf(value)
  return String(vars?.[name] ?? allTokens(kit).find((token) => token.name === name)?.default ?? value)
}

const FIRST_COLOR: Record<string, string> = { color: 'text', background: 'surface', 'background-color': 'surface' }

// What a style added starts as: a color of the theme's, the first step of its scale, or nothing yet for anything else.
export function startingValue(property: string): string {
  if (isColor(property)) return valueOf(FIRST_COLOR[property] ?? 'border')
  return scaleFor(property)?.[0] ?? ''
}

export const STYLE_GROUPS = [
  { label: 'Color', properties: ['color', 'background', 'border-color'] },
  { label: 'Shape', properties: ['border-radius', 'box-shadow', 'border', 'opacity'] },
  { label: 'Type', properties: ['font-size', 'font-weight', 'font-family', 'text-align', 'letter-spacing'] },
  { label: 'Layout', properties: ['flex', 'width', 'max-width', 'aspect-ratio', 'align-self', 'gap'] },
]

// Padding and margin are the box over the rows, so never a row of their own.
const isBoxSide = (property: string): boolean => /^(padding|margin)(-(top|right|bottom|left))?$/.test(property)

export const boxChange = (style: Record<string, unknown> | undefined, next: Record<string, string | undefined>) =>
  Object.fromEntries(Object.entries(next).filter(([property, value]) => value !== style?.[property]))

const STYLE_NAME = /(gap|padding|margin|radius|colou?r|background|fill|shadow|size|weight|font|width|height)$/i

// A block's props that take a style value, so are offered tokens: those whose default is one, or named for one.
export const tokenProps = (spec: BlockSpec | undefined): string[] =>
  Object.entries(spec?.props ?? {})
    .filter(([name, prop]) => prop.type === 'string' && (String(prop.default ?? '').startsWith('var(--w-') || STYLE_NAME.test(name)))
    .map(([name]) => name)

// A state's styles; or the node's own, each bound to data with no value of its own too, but the box's sides and the
// block's own builtinTokens, which have places of their own.
type StyleRow = [property: string, value: string | number | undefined]

export function styleRows(node: TreeNode, field: 'style' | 'hover' | 'pressed' | 'focus', own: readonly string[] = []): StyleRow[] {
  if (field !== 'style') return Object.entries(node[field] ?? {})
  const values = node.style ?? {}
  const boundOnly = Object.keys(node.bindStyle ?? {}).filter((property) => !(property in values))
  return [...Object.entries(values), ...boundOnly.map((property): StyleRow => [property, undefined])].filter(
    ([property]) => !isBoxSide(property) && !own.includes(property),
  )
}

// What a token is where the node's drawn before the node sets it: the library's look, else its default.
export function themedValue(property: string, kit: Kit, vars?: TokenValues): string | undefined {
  const name = property.replace(/^--w-/, '')
  return vars?.[name] ?? allTokens(kit).find((token) => token.name === name)?.default
}

// A block's own token under its name, as its rows' heading says whose: a Card's `--w-card-padding` is `padding`.
export function ownTokenLabel(property: string, type: string): string {
  const name = property.replace(/^--w-/, '')
  const prefix = `${type.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}-`
  return name.startsWith(prefix) ? name.slice(prefix.length) : name
}

// Typing padding on a block that pads with a token of its own points to it, so a Card's body pads as every card's does
// and its picture still runs to the edge; padding and margin otherwise are the box above.
export function typedStyle(property: string, node: TreeNode, own: readonly string[]): { add: string } | { note: string } {
  const token = `--w-${node.type.toLowerCase()}-padding`
  if (/^padding(-(top|right|bottom|left))?$/.test(property) && own.includes(token))
    return { note: `A ${node.type} pads with its ${token.slice(4)}, in its own rows below.` }
  if (isBoxSide(property)) return { note: 'Padding and margin are the box above: click a side to set it.' }
  return { add: property }
}
