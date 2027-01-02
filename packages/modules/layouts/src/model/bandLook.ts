import { builtinTokens } from '@curlytail/core'
import type { Kit, Token } from '@curlytail/core'
import type { Step } from '../types'

const COLORS = new Set(['bg', 'surface', 'text', 'muted', 'accent', 'accent-contrast', 'border', 'alert', 'success', 'link'])
const COLOR_NAME = /(-bg|-surface|background|-text|-colou?r|-border|-accent)$/
// Made to sit behind things, so its dark half is a dark one too.
const BACKDROP = /^(surface|bg)$|(-bg|-surface|background)$/
const TEXTY = /text|muted|contrast/

const valueOf = (name: string) => `var(--w-${name})`
const allTokens = (kit: Kit | undefined): Token[] => [...builtinTokens, ...(kit?.tokens ?? [])]
const colorNames = (kit: Kit | undefined): string[] => [
  ...new Set(
    allTokens(kit)
      .map((token) => token.name)
      .filter((name) => COLORS.has(name) || COLOR_NAME.test(name)),
  ),
]

// Those made to go behind things first, as they look right in light and dark alike.
export function bandColors(kit?: Kit): string[] {
  const names = colorNames(kit)
  return [...names.filter((name) => BACKDROP.test(name)), ...names.filter((name) => !BACKDROP.test(name))].map(valueOf)
}

export function textColors(kit?: Kit): string[] {
  const names = colorNames(kit)
  return [...names.filter((name) => TEXTY.test(name)), ...names.filter((name) => !TEXTY.test(name))].map(valueOf)
}

export function swatchOf(value: string, kit?: Kit): string {
  let drawn = value
  for (let depth = 0; depth < 4 && drawn.startsWith('var(--w-'); depth++) {
    const name = drawn.slice('var(--w-'.length, -1)
    const found = allTokens(kit).find((token) => token.name === name)?.default
    if (!found) break
    drawn = found
  }
  return drawn
}

export const PADDINGS: readonly Step[] = [
  { label: 'None', value: '' },
  { label: 'S', value: 'var(--w-space-4)' },
  { label: 'M', value: 'var(--w-space-6)' },
  { label: 'L', value: 'var(--w-space-8)' },
]

export const CORNERS: readonly Step[] = [
  { label: 'Square', value: '' },
  { label: 'S', value: 'var(--w-radius-sm)' },
  { label: 'M', value: 'var(--w-radius-md)' },
  { label: 'L', value: 'var(--w-radius-lg)' },
]

// A value typed into the JSON is none of the steps.
export function stepOf(steps: readonly Step[], value: string | number | undefined): string {
  const set = String(value ?? '')
  return steps.some((step) => step.value === set) ? set : 'custom'
}
