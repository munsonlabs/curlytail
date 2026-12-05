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

// Lucide's icons are plain shapes. One fetched with anything else in it (a script, a handler, a link) isn't drawn, as
// it's drawn as markup on a page that may hold someone's session.
const SHAPES = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect'])

const isPlainShape = (element: Element) =>
  SHAPES.has(element.localName) && [...element.attributes].every(({ name }) => !name.startsWith('on') && !name.includes('href'))

// Written out again from what was read, so nothing outside the <svg> (a comment, say) is drawn.
function plainSvg(markup: string): string | undefined {
  const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement
  return [svg, ...svg.querySelectorAll('*')].every(isPlainShape) ? new XMLSerializer().serializeToString(svg) : undefined
}

/**
 * Any Lucide icon, fetched from `lucide-static` on jsDelivr the first time it's drawn, for `addLucideIcons`. `version`
 * pins the release it's fetched from (`'0.469.0'`), so a new one never changes the icons, or what they're drawn from.
 */
export function lucideFromCdn(version: string): IconSource {
  return cached({
    async resolve({ name }) {
      if (!LUCIDE_NAME.test(name)) return undefined
      const response = await fetch(`https://cdn.jsdelivr.net/npm/lucide-static@${version}/icons/${name}.svg`)
      const svg = response.ok ? plainSvg(await response.text()) : undefined
      return svg === undefined ? undefined : drawnAs(svg)
    },
  })
}
