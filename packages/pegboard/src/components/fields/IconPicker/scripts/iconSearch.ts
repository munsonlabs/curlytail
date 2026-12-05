/**
 * Icons as a picker offers them: each `{ name, tags }`, searched by name and then by tag, and a name typed in that isn't
 * listed, when the picker takes one.
 */
import type { IconGiven, IconItem } from './IconPicker.types'

/**
 * The icons a picker is given, names or `{ name, tags?, mark?, markLabel? }`, as items, each name once: the first
 * of a name is kept, so the ones that matter most go first.
 */
export function iconItems(icons: IconGiven[]): IconItem[] {
  const seen = new Set<string>()
  const items: IconItem[] = []
  for (const icon of icons) {
    const item: IconItem = typeof icon === 'string' ? { name: icon, tags: [] } : { ...icon, tags: icon?.tags ?? [] }
    if (typeof item.name !== 'string') throw new Error('[pegboard] IconPicker’s icons are names, or objects with a name.')
    if (seen.has(item.name)) continue
    seen.add(item.name)
    items.push(item)
  }
  return items
}

/**
 * The icons matching a search, at most `limit`: the name itself first, then names starting with it, names with it
 * inside, and last those with a tag that has it. The first `limit` of them all for no query.
 */
export function searchIcons<Icon extends { name: string; tags: string[] }>(icons: Icon[], query: string, limit = 120): Icon[] {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return icons.slice(0, limit)
  const starts: Icon[] = []
  const contains: Icon[] = []
  const tagged: Icon[] = []
  for (const icon of icons) {
    if (icon.name === wanted) starts.unshift(icon)
    else if (icon.name.startsWith(wanted)) starts.push(icon)
    else if (icon.name.includes(wanted)) contains.push(icon)
    else if (icon.tags.some((tag) => tag.toLowerCase().includes(wanted))) tagged.push(icon)
  }
  return [...starts, ...contains, ...tagged].slice(0, limit)
}

/**
 * The name typed in a search, to use though it isn't among `found`: lowercase, as icon sets name their icons, and only
 * when `pattern` allows it. Nothing without a pattern, for a picker that takes only what it lists.
 */
export function typedIcon(query: string, pattern: RegExp | undefined, found: { name: string }[]): string | undefined {
  const name = query.trim().toLowerCase()
  if (!pattern || !name || !pattern.test(name)) return undefined
  return found.some((icon) => icon.name === name) ? undefined : name
}

/**
 * Where an arrow key moves to in a grid of `count` tiles, `columns` to a row, from tile `index`: `-1` is above the
 * first row (back to the search), and a move off the end stays put.
 */
export function stepInGrid(index: number, key: string, count: number, columns: number): number {
  const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }
  const step = steps[key]
  if (step === undefined) return index
  const next = index + step
  if (next < 0) return key === 'ArrowUp' ? -1 : 0
  return next < count ? next : index
}
