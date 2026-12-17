import type { Theme } from '../types'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function themeProblem(theme: Theme): string | undefined {
  if (!isRecord(theme) || typeof theme.id !== 'string' || !theme.id) return 'needs an id: what a widget picks it by'
  if (!isRecord(theme.values) || !Object.values(theme.values).every((value) => typeof value === 'string'))
    return 'needs values: { <token>: "<css value>" }'
  if (theme.dark !== undefined && typeof theme.dark !== 'string') return 'names its dark partner by its id'
  if (theme.scheme !== undefined && theme.scheme !== 'light' && theme.scheme !== 'dark') return 'has a scheme of "light" or "dark"'
  return undefined
}

export function defineTheme(theme: Theme): Theme {
  const problem = themeProblem(theme)
  if (problem) throw new Error(`[curlytail] a theme${typeof theme?.id === 'string' && theme.id ? ` "${theme.id}"` : ''} ${problem}`)
  return theme
}

export const lightTheme = defineTheme({ id: 'light', label: 'Light', dark: 'dark', values: {} })

export const darkTheme = defineTheme({
  id: 'dark',
  label: 'Dark',
  // Dark on its own too, when a kit has it without lightTheme to name it.
  scheme: 'dark',
  values: {
    bg: '#18181b',
    surface: '#27272a',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#fb923c',
    'accent-contrast': '#1c1917',
    border: '#3f3f46',
    alert: '#f87171',
    'alert-contrast': '#1c1917',
    success: '#4ade80',
  },
})
