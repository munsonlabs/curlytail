import Fuse, { type FuseResultMatch } from 'fuse.js'
import type { BasePaletteGroup, BasePaletteItem } from './BaseCommandPalette.types'

/** A run of a command's text, `marked` where it matches what's typed. */
export interface TextPart {
  text: string
  marked: boolean
}

/** A command as the palette shows it: its label, suffix and description in parts, the matched runs marked. */
export interface ShownCommand {
  item: BasePaletteItem
  label: TextPart[]
  suffix: TextPart[]
  description: TextPart[]
}

export interface ShownGroup {
  id: string
  label?: string
  items: ShownCommand[]
}

interface Found {
  item: BasePaletteItem
  group: string
}

const KEYS = ['label', 'description', 'suffix'] as const

// A near match anywhere in the label, description or suffix.
const SEARCH = { keys: KEYS.map((key) => `item.${key}`), threshold: 0.1, ignoreLocation: true, includeMatches: true }

const plain = (text?: string): TextPart[] => (text ? [{ text, marked: false }] : [])

/** `text` in runs, those `ranges` covers marked: a range shorter than what's typed isn't. */
function partsOf(text: string, ranges: readonly (readonly [number, number])[], typedLength: number): TextPart[] {
  const parts: TextPart[] = []
  let from = 0
  for (const [start, end] of ranges) {
    if (end + 1 - start < typedLength) continue
    if (start > from) parts.push({ text: text.slice(from, start), marked: false })
    parts.push({ text: text.slice(start, end + 1), marked: true })
    from = end + 1
  }
  if (from < text.length) parts.push({ text: text.slice(from), marked: false })
  return parts
}

function shown(item: BasePaletteItem, matches: readonly FuseResultMatch[] = [], typedLength = 0): ShownCommand {
  const partsFor = (key: (typeof KEYS)[number]) => {
    const match = matches.find((each) => each.key === `item.${key}`)
    const text = item[key]
    return match && text ? partsOf(text, match.indices, typedLength) : plain(text)
  }
  return { item, label: partsFor('label'), suffix: partsFor('suffix'), description: partsFor('description') }
}

/**
 * A palette's groups narrowed to what `term` finds, each to `limit` items: nothing typed shows every group as it is;
 * otherwise the groups come in the order of their best match, and the items in each best first. A group with nothing
 * found is left out.
 */
export function searchPalette(groups: BasePaletteGroup[], term: string, limit = 12): ShownGroup[] {
  const typed = term.trim()
  const groupOf = ({ id, label }: BasePaletteGroup, items: ShownCommand[]) => ({ id, label, items: items.slice(0, limit) })
  const whole = (group: BasePaletteGroup) =>
    groupOf(
      group,
      (group.items ?? []).map((item) => shown(item)),
    )
  if (!typed) return groups.map(whole).filter((group) => group.items.length)

  const everything: Found[] = groups.flatMap((group) => (group.items ?? []).map((item) => ({ item, group: group.id })))
  const byGroup = new Map<string, ShownCommand[]>()
  for (const { item: found, matches } of new Fuse(everything, SEARCH).search(typed)) {
    byGroup.set(found.group, [...(byGroup.get(found.group) ?? []), shown(found.item, matches, typed.length)])
  }
  const groupNamed = (id: string) => groups.find((group) => group.id === id)!
  return [...byGroup].map(([id, items]) => groupOf(groupNamed(id), items))
}
