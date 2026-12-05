import { cached, register, type IconSource, type ResolvedIcon } from '@munsonlabs/sigil'
import { PEGBOARD_ICONS } from './pegboardIcons'

/** The library pegboard's own icons are in, and the one an app adds Lucide icons to. */
export const LUCIDE = 'lucide'

const LUCIDE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const icons: Record<string, string> = { ...PEGBOARD_ICONS }
const sources: IconSource[] = []

const drawnAs = (svg: string): ResolvedIcon => ({ tag: 'span', className: 'icon-svg', html: svg })

/**
 * Pegboard's Lucide library: its own icons and those an app adds, answered at once, so they're drawn on their first
 * frame; any other name is asked of the sources an app adds, in turn. With none, it isn't drawn: nothing is fetched.
 */
export const lucideLibrary: IconSource = {
  resolveSync(request) {
    if (Object.hasOwn(icons, request.name)) return drawnAs(icons[request.name])
    for (const source of sources) {
      const icon = source.resolveSync?.(request)
      if (icon) return icon
    }
    return undefined
  },
  async resolve(request) {
    for (const source of sources) {
      const icon = await source.resolve?.(request)
      if (icon) return icon
    }
    return undefined
  },
}

function isSource(added: Record<string, string> | IconSource): added is IconSource {
  return typeof added.resolve === 'function' || typeof added.resolveSync === 'function'
}

/**
 * Adds Lucide icons beside pegboard's own: their SVG by name, drawn at once, or a source asked for any name it hasn't
 * (`lucideFromCdn()`). An icon already drawn by one of those names is drawn again.
 */
export function addLucideIcons(added: Record<string, string> | IconSource): void {
  if (isSource(added)) sources.push(added)
  else Object.assign(icons, added)
  void register(LUCIDE, lucideLibrary)
}

/** Any Lucide icon, fetched from `lucide-static` on jsDelivr the first time it's drawn, for `addLucideIcons`. */
export function lucideFromCdn(version = 'latest'): IconSource {
  return cached({
    async resolve({ name }) {
      if (!LUCIDE_NAME.test(name)) return undefined
      const response = await fetch(`https://cdn.jsdelivr.net/npm/lucide-static@${version}/icons/${name}.svg`)
      return response.ok ? drawnAs(await response.text()) : undefined
    },
  })
}
