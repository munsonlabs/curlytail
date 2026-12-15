import { defineTheme, lightTheme } from '../theme/themes'
import type { Theme } from '../types'

export function checkedThemes(given: readonly Theme[] = []): Theme[] {
  if (!given.length) return [lightTheme]
  const ids = new Set<string>()
  for (const theme of given) {
    defineTheme(theme)
    if (ids.has(theme.id)) throw new Error(`[curlytail] two themes share the id "${theme.id}"`)
    ids.add(theme.id)
  }
  return [...given]
}
