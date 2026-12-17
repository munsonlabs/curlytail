import type { BlockSpec } from '../../types'

// No `type`s on purpose: Boolean casting would turn an absent prop into `false` before its default applies.
export function blockProps<S extends BlockSpec>(spec: S): Record<keyof S['props'], { default: any }> {
  return Object.fromEntries(Object.entries(spec.props).map(([name, prop]) => [name, { default: prop.default }])) as Record<
    keyof S['props'],
    { default: any }
  >
}

export const isBlank = (value: unknown): boolean => value == null || value === ''

export const toText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : ''

export const toFlexAlign = (value: unknown): string | undefined =>
  value === 'start' ? 'flex-start' : value === 'end' ? 'flex-end' : (value as string | undefined)

const SCHEME = /^([a-z][a-z0-9+.-]*):/i

export const LINK_SCHEMES = ['http', 'https', 'mailto', 'tel']

/** Relative, or on one of `schemes`; nothing else (`javascript:`, `data:`), so a widget's JSON can't run code. */
export function safeAddress(value: unknown, schemes: readonly string[] = LINK_SCHEMES): string | undefined {
  const address = toText(value).trim()
  if (!address) return undefined
  const scheme = address.replace(/[\s\p{Cc}]/gu, '').match(SCHEME)?.[1]
  return !scheme || schemes.includes(scheme.toLowerCase()) ? address : undefined
}

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

// As many columns as fit `minWidth` when it's given, else `columns` of them, each never wider than the grid.
export function gridColumns(columns: unknown, minWidth: unknown): string {
  const min = toText(minWidth).trim()
  if (min) return `repeat(auto-fill, minmax(min(${min}, 100%), 1fr))`
  return `repeat(${Math.max(1, Math.round(Number(columns) || 1))}, minmax(0, 1fr))`
}
