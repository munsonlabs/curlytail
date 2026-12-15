import { onScopeDispose, ref } from 'vue'
import type { Ref } from 'vue'
import type { Kit, Scheme, SchemePreference, Theme } from '../types'

const DARK_QUERY = '(prefers-color-scheme: dark)'

// One media query for every widget on the page, listened to while any is drawn.
let preferred: Ref<Scheme> | undefined
let listeners = 0
let media: MediaQueryList | undefined

function readPreference(): void {
  if (preferred && media) preferred.value = media.matches ? 'dark' : 'light'
}

export function usePreferredScheme(): Readonly<Ref<Scheme>> {
  preferred ??= ref<Scheme>('light')
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return preferred
  if (listeners++ === 0) {
    media = window.matchMedia(DARK_QUERY)
    readPreference()
    media.addEventListener('change', readPreference)
  }
  onScopeDispose(() => {
    if (--listeners === 0) media?.removeEventListener('change', readPreference)
  })
  return preferred
}

export const resolveScheme = (preference: SchemePreference | undefined, device: Scheme): Scheme =>
  preference === 'light' || preference === 'dark' ? preference : device

export const themeScheme = (kit: Kit, theme: Theme): Scheme =>
  theme.scheme ?? (kit.themes.some((other) => other.dark === theme.id) ? 'dark' : 'light')

const findTheme = (kit: Kit, id: string | undefined): Theme => kit.themes.find((theme) => theme.id === id) ?? kit.themes[0]!

function partnerOf(kit: Kit, theme: Theme, scheme: Scheme): Theme | undefined {
  return scheme === 'dark' ? kit.themes.find((other) => other.id === theme.dark) : kit.themes.find((other) => other.dark === theme.id)
}

// A theme the widget names keeps its look when it has no partner; only the kit's default falls back to any of the scheme.
export function themeForScheme(kit: Kit, id: string | undefined, scheme: Scheme): Theme {
  const named = findTheme(kit, id)
  if (themeScheme(kit, named) === scheme) return named
  const partner = partnerOf(kit, named, scheme)
  if (partner) return partner
  const asked = id !== undefined && kit.themes.some((theme) => theme.id === id)
  return (asked ? undefined : kit.themes.find((theme) => themeScheme(kit, theme) === scheme)) ?? named
}
