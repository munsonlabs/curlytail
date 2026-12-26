import { getIcon, register, unregister } from '@munsonlabs/sigil'
import { hashText } from '../../library/format'
import type { IconSet, Kit, IconSource } from '../../types'
import { cleanSvg } from './cleanSvg'
import { iconSource } from './sets'

// Where a kit's widgets' icons are when nothing else says: its own sigil library, never `lucide`, which a studio's
// page has for its own icons, beside the kit's studio entry.
export const WIDGET_ICONS = 'widget-icons'

async function cleaned(svg: string, from: string): Promise<string> {
  const clean = await cleanSvg(svg)
  if (!clean) throw new Error(`${from} isn't an SVG`)
  return clean
}

async function fetchedSvg(url: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return cleaned(await response.text(), url)
}

async function iconSvg(icon: string, set: IconSet, source: IconSource | undefined): Promise<string> {
  const own = set.custom?.[icon]
  if (own) return cleaned(own, `The icon "${icon}"`)
  const theirs = set.map?.[icon] ?? source?.map?.[icon] ?? icon
  if (source) return fetchedSvg(source.url(theirs))
  const drawn = await getIcon(theirs, { library: WIDGET_ICONS })
  if (drawn?.html) return drawn.html
  throw new Error(`The icon "${icon}" is in neither the set nor ${WIDGET_ICONS}`)
}

// Each kit's own sets by object, not id: two kits on a page may share an id and not their sets.
const kitNumbers = new WeakMap<object, number>()
let kitsNumbered = 0
const kitNumber = (sets: object): number => {
  if (!kitNumbers.has(sets)) kitNumbers.set(sets, ++kitsNumbered)
  return kitNumbers.get(sets)!
}

// Oldest first: a set a studio has moved on from goes after a while.
const registered: string[] = []
const KEPT = 20

function registerOnce(name: string, set: IconSet, source: IconSource | undefined): void {
  if (registered.includes(name)) return
  void register(name, { resolver: (icon) => iconSvg(icon, set, source), ...(source?.transform && { mutator: source.transform }) })
  registered.push(name)
  if (registered.length > KEPT) unregister(registered.shift()!)
}

// Each kit's names by base, so its set, custom SVGs and all, is hashed once and not once for every icon drawn.
const namesByKit = new WeakMap<Kit, Map<string, string>>()

function libraryName(kit: Kit, set: IconSet, base: string): string {
  const names = namesByKit.get(kit) ?? new Map<string, string>()
  namesByKit.set(kit, names)
  const name = names.get(base) ?? `curlytail-icons-${hashText(`${kitNumber(kit.iconSets)}|${JSON.stringify(set)}`)}`
  names.set(base, name)
  return name
}

// The sigil library a kit's icons draw from: its set's (a library's over its own), registered the first time it's asked;
// or, for a node with a set of its own (`base`), the library's own icons and that set's, whose names aren't the map's.
export function iconLibraryFor(kit: Kit, base?: string): string {
  const set = base ? { custom: kit.icons?.custom, base } : kit.icons
  if (!set) return WIDGET_ICONS
  // Registered again if it's been let go since, as a studio moves through many sets.
  const name = libraryName(kit, set, base ?? '')
  registerOnce(name, set, iconSource(set.base, kit))
  return name
}
