import { onScopeDispose, ref } from 'vue'
import { kitTokenDefaults, tokenVars } from './tokens.js'

const QUERY = '(prefers-color-scheme: dark)'

let preferred
let listeners = 0
let media
const readPreference = () => {
  if (preferred && media) preferred.value = media.matches ? 'dark' : 'light'
}

/** The device's colour scheme, from one media query shared by every widget. */
export function usePreferredScheme() {
  if (!preferred) preferred = ref('light')
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    if (listeners++ === 0) {
      media = window.matchMedia(QUERY)
      readPreference()
      media.addEventListener('change', readPreference)
    }
    onScopeDispose(() => {
      if (--listeners === 0) media?.removeEventListener('change', readPreference)
    })
  }
  return preferred
}

/** The scheme a widget is drawn in: `light` or `dark` when it's asked for one, else the device's. */
export const resolveScheme = (preference, device) => (preference === 'light' || preference === 'dark' ? preference : device)

/** A theme's scheme: dark when it says so or another theme names it as its `dark`, otherwise light. */
export const themeScheme = (kit, theme) => theme.scheme ?? (kit.themes.some((t) => t.dark === theme.id) ? 'dark' : 'light')

const getTheme = (kit, id) => (id && kit.themes.find((t) => t.id === id)) || kit.themes[0]

/** The theme for a scheme: itself, its partner, or (when none was named) the kit's first of that scheme. */
export function themeForScheme(kit, id, scheme) {
  const base = getTheme(kit, id)
  if (themeScheme(kit, base) === scheme) return base
  const partner = scheme === 'dark' ? kit.themes.find((t) => t.id === base.dark) : kit.themes.find((t) => t.dark === base.id)
  return partner ?? (id ? undefined : kit.themes.find((t) => themeScheme(kit, t) === scheme)) ?? base
}

/**
 * A kit's look in a scheme as inline CSS variables, as a widget's root has it: `color-scheme`, the kit's own tokens'
 * defaults, then its theme's values (`themeId`, or its first, swapped for its partner in that scheme).
 */
export const themeVars = (kit, themeId, scheme) => ({
  'color-scheme': scheme,
  ...tokenVars(kitTokenDefaults(kit)),
  ...tokenVars(themeForScheme(kit, themeId, scheme).values),
})
