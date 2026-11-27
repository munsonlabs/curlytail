/**
 * Design tokens: named values every block reads as CSS variables (`accent` is `--w-accent`), so a theme changes how
 * every widget looks without touching one. Scale tokens are the raw steps; role tokens say what a value is for and point
 * at a step. `styles.css` declares the same defaults.
 */

/** A token's value as CSS: `varOf('space-3')` is `var(--w-space-3)`. */
const varOf = (name) => `var(--w-${name})`
const token = (name, value, description) => ({ name, default: value, ...(description && { description }) })

export const tokens = [
  token('bg', 'transparent', 'Behind the whole widget'),
  token('surface', '#f4f4f5', 'Raised areas: cards'),
  token('text', '#18181b'),
  token('muted', '#71717a', 'Captions, secondary details'),
  token('accent', '#c2410c', 'Buttons, kickers, links'),
  token('accent-contrast', '#ffffff', 'Text on the accent colour'),
  token('border', '#e4e4e7', 'Dividers and outlines'),

  token('font', 'system-ui, sans-serif'),
  token('text-sm', '0.82rem'),
  token('text-md', '0.95rem'),
  token('text-xl', '1.35rem'),
  token('weight-bold', '700'),

  token('space-1', '4px'),
  token('space-2', '8px'),
  token('space-3', '12px'),
  token('radius-md', '12px'),
  token('radius-full', '999px'),

  token('gap', varOf('space-2'), 'Between a Stack’s or Repeat’s children'),
  token('title-size', varOf('text-xl')),
  token('body-size', varOf('text-md')),
  token('caption-size', varOf('text-sm')),
  token('card-bg', varOf('surface')),
  token('card-padding', varOf('space-3')),
  token('card-radius', varOf('radius-md')),
  token('button-radius', varOf('radius-full')),
  token('button-padding', `${varOf('space-1')} ${varOf('space-3')}`),
]

/** A kit's own tokens' defaults, as values a theme's go over: `{ "banner-bg": "#172a3a" }`. */
export const kitTokenDefaults = (kit) => Object.fromEntries((kit?.tokens ?? []).map((t) => [t.name, t.default]))

/** Every token a kit's widgets can read: Curlytail's own, then the kit's. */
export const kitTokens = (kit) => [...tokens, ...(kit?.tokens ?? [])]

/** `{ "--w-accent": "#c2410c" }` from `{ accent: "#c2410c" }`. Keys already prefixed pass through. */
export function tokenVars(values) {
  return Object.fromEntries(Object.entries(values ?? {}).map(([name, value]) => [name.startsWith('--') ? name : `--w-${name}`, value]))
}

/**
 * The kit with `vars` over every one of its themes: a library's own look, which each widget's `vars` go over in turn.
 * The kit itself when there are none.
 */
export function withVars(kit, vars) {
  if (!vars || !Object.keys(vars).length) return kit
  const over = tokenVars(vars)
  return { ...kit, themes: kit.themes.map((theme) => ({ ...theme, values: { ...tokenVars(theme.values), ...over } })) }
}

/** A named set of token values. `dark` names a light theme's partner; `scheme` marks a dark one nobody names. */
export const defineTheme = (theme) => theme

export const lightTheme = defineTheme({ id: 'light', label: 'Light', dark: 'dark', values: {} })

export const darkTheme = defineTheme({
  id: 'dark',
  label: 'Dark',
  // Dark on its own too, when a kit uses it without lightTheme.
  scheme: 'dark',
  values: {
    bg: '#18181b',
    surface: '#27272a',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#fb923c',
    'accent-contrast': '#1c1917',
    border: '#3f3f46',
  },
})
