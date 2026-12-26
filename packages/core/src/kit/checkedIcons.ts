import { iconSetOf } from '../theme/icons'
import type { IconSet, IconSource } from '../types'

export function checkedIcons(icons: IconSet | undefined): IconSet | undefined {
  if (icons === undefined) return undefined
  const set = iconSetOf(icons)
  if (!set) throw new Error('[curlytail] icons is a set: { base, custom, map }, with something in it')
  return set
}

export function checkedIconSets(given: Record<string, IconSource> = {}): Record<string, IconSource> {
  const sets: Record<string, IconSource> = Object.create(null)
  for (const [id, set] of Object.entries(given)) {
    if (typeof set?.url !== 'function') throw new Error(`[curlytail] icon set "${id}" needs a url(name): where each of its SVGs is`)
    if (set.transform !== undefined && typeof set.transform !== 'function') throw new Error(`[curlytail] icon set "${id}"'s transform is a function`)
    sets[id] = { label: id, ...set }
  }
  return sets
}
