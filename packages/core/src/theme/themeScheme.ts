import type { Kit, Scheme, Theme } from '../types'

// Apart from `scheme.ts`, so what checks a widget reads it without Vue.
export const themeScheme = (kit: Kit, theme: Theme): Scheme =>
  theme.scheme ?? (kit.themes.some((other) => other.dark === theme.id) ? 'dark' : 'light')
