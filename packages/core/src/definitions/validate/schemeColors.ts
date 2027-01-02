import { themeScheme } from '../../theme/themeScheme'
import { tokenVars } from '../../theme/tokens'
import type { Definition, Kit, Problem, TokenValues } from '../../types'

// The colors a dark theme changes: one a widget sets itself stays put in the dark.
const SCHEME_COLORS = ['bg', 'surface', 'text', 'muted', 'border', 'accent-contrast']

const followsScheme = (value: string) => /\blight-dark\(/.test(value)

// A color the widget or a variant sets that won't follow a dark theme, unless the widget says its colors are fixed.
export function schemeWarnings(kit: Kit, definition: Definition): Problem[] {
  const dark = kit.themes.some((theme) => themeScheme(kit, theme) === 'dark')
  if (definition.fixedColors || !dark) return []
  const warn = (given: TokenValues | undefined, variant?: string): Problem[] => {
    // Named either way a widget may write them: `surface` or `--w-surface`.
    const vars = tokenVars(given)
    return SCHEME_COLORS.filter((name) => vars[`--w-${name}`] !== undefined && !followsScheme(vars[`--w-${name}`]!)).map((name) => ({
      ...(variant && { variant }),
      severity: 'warning',
      message: `Sets ${name} itself, so it won't change in dark mode. Leave it to the theme, give it a dark value with light-dark(), or mark the widget's colors as fixed.`,
    }))
  }
  return [...warn(definition.vars), ...(definition.variants ?? []).flatMap((variant) => (variant.when?.scheme ? [] : warn(variant.vars, variant.id)))]
}
