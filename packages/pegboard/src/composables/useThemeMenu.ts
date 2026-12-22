import { computed } from 'vue'
import { schemePickable, usePageScheme } from './usePageScheme'
import { useLabels } from './useLabels'
import type { EditorTheme } from '../types/page'

const ICONS = { light: 'i-lucide-sun', dark: 'i-lucide-moon' }

/**
 * The editor's own theme as a menu: `current` (light or dark), its `items`, the chosen one checked, and `item`, all of
 * it as one entry with them as its submenu, for a ⋯ menu when there's no room for `ThemeButton`. Each is named by the
 * `themeLight`, `themeDark` and `theme` labels. `pickable` is false where the app gave its `BaseApp` a `scheme`, so none
 * of it is shown.
 */
export function useThemeMenu() {
  const pickable = schemePickable()
  const scheme = usePageScheme()
  const labels = useLabels()
  const themes = computed<EditorTheme[]>(() => [
    { value: 'light', label: labels.value.themeLight, icon: ICONS.light },
    { value: 'dark', label: labels.value.themeDark, icon: ICONS.dark },
  ])
  const current = computed(() => themes.value.find((theme) => theme.value === scheme.value)!)
  const items = computed(() =>
    themes.value.map((theme) => ({
      label: theme.label,
      icon: theme.icon,
      type: 'checkbox' as const,
      checked: scheme.value === theme.value,
      onSelect: () => (scheme.value = theme.value),
    })),
  )
  const item = computed(() => ({ label: labels.value.theme, icon: current.value.icon, children: items.value }))
  return { current, items, item, pickable }
}
