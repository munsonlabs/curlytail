import { isIconAddress } from '../../theme/icons'
import type { Kit, KitIconSet } from '../../types'

export const CDN = 'https://cdn.jsdelivr.net/npm'

// Pinned, so an icon never changes under a published widget.
export const PINNED = { lucide: 'lucide-static@0.469.0', tabler: '@tabler/icons@3.31.0', phosphor: '@phosphor-icons/core@2.1.1' }

export const ICON_SETS: Record<string, KitIconSet> = {
  lucide: { label: 'Lucide', url: (name) => `${CDN}/${PINNED.lucide}/icons/${name}.svg` },
  tabler: { label: 'Tabler', url: (name) => `${CDN}/${PINNED.tabler}/icons/outline/${name}.svg` },
  phosphor: { label: 'Phosphor', url: (name) => `${CDN}/${PINNED.phosphor}/assets/regular/${name}.svg` },
}

// A base's SVGs: a kit's own set, one of Curlytail's, or an address with `{name}` in it.
export function iconSource(base: string | undefined, kit: Kit): KitIconSet | undefined {
  if (isIconAddress(base)) return { url: (name) => base.replaceAll('{name}', encodeURIComponent(name)) }
  if (!base) return undefined
  return kit.iconSets?.[base] ?? ICON_SETS[base]
}
