import type { DockLocation, DockPanel, DockPlace, DockSideName, DocksLayout } from '../../../types/docks'

/**
 * Where the panels go, as data: each side of the canvas is a dock, a column of groups, and a group is panels shown as
 * tabs, one at a time. `{ start: [['layers'], ['insert']], end: [['theme'], ['json']] }`.
 */

export const SIDES: DockSideName[] = ['start', 'end']

/** The layout panels start in: on their `side`, each in a group of its own, unless they name the same `group`. */
export function defaultDocks(panels: DockPanel[]): DocksLayout {
  const docks: DocksLayout = { start: [], end: [], floating: [] }
  const groups = new Map<string, string[]>()
  for (const panel of panels) {
    if (panel.float) {
      docks.floating.push(panel.id)
      continue
    }
    const side = panel.side === 'end' ? 'end' : 'start'
    const key = `${side}:${panel.group ?? panel.id}`
    let group = groups.get(key)
    if (!group) {
      group = []
      groups.set(key, group)
      docks[side].push(group)
    }
    group.push(panel.id)
  }
  return docks
}

/**
 * `saved` (what was remembered) made to fit the panels there are now: ones gone are dropped, new
 * ones go where they'd start. Without `saved`, the default.
 */
export function reconcileDocks(saved: unknown, panels: DockPanel[]): DocksLayout {
  const fresh = defaultDocks(panels)
  if (!saved || typeof saved !== 'object') return fresh
  const remembered = withLineSides(saved as Partial<Record<keyof DocksLayout, unknown>>)
  const ids = new Set(panels.map((panel) => panel.id))
  const placed = new Set<string>()
  const keep = (list: unknown): string[] => (Array.isArray(list) ? list.filter((id) => ids.has(id) && !placed.has(id) && placed.add(id)) : [])
  const docks: DocksLayout = {
    start: (Array.isArray(remembered.start) ? remembered.start : []).map(keep).filter((group) => group.length),
    end: (Array.isArray(remembered.end) ? remembered.end : []).map(keep).filter((group) => group.length),
    floating: keep(remembered.floating),
  }
  // What's new goes where it would start: into its default group's first panel's group, or a new one.
  for (const side of SIDES)
    for (const group of fresh[side]) {
      const missing = group.filter((id) => !placed.has(id))
      if (!missing.length) continue
      const home = docks[side].find((each) => each.some((id) => group.includes(id)))
      if (home) home.push(...missing)
      else docks[side].push(missing)
      missing.forEach((id) => placed.add(id))
    }
  for (const id of fresh.floating) if (!placed.has(id)) docks.floating.push(id)
  return docks
}

/** What was remembered before the sides were `start` and `end`, `left` and `right` then, read as they are now. */
export function withLineSides<Remembered extends object>(remembered: Remembered): Remembered {
  if (!('left' in remembered || 'right' in remembered) || 'start' in remembered || 'end' in remembered) return remembered
  const { left, right, ...rest } = remembered as Remembered & { left?: unknown; right?: unknown }
  return { ...rest, start: left, end: right } as Remembered
}

/** Where `id` is: `{ side, group }` (indexes), `{ floating: true }`, or undefined. */
export function locate(docks: DocksLayout, id: string): DockLocation | undefined {
  if (docks.floating.includes(id)) return { floating: true }
  for (const side of SIDES) {
    const group = docks[side].findIndex((ids) => ids.includes(id))
    if (group >= 0) return { side, group }
  }
  return undefined
}

/**
 * `docks` with `id` moved to `to`: `{ side, group, tab: true }` joins that group's tabs; `{ side, at }`
 * makes a group of its own at that place in the side's column; `{ floating: true }` floats it.
 */
export function movePanel(docks: DocksLayout, id: string, to: DockPlace): DocksLayout {
  const others = (ids: string[]) => ids.filter((each) => each !== id)
  const next: DocksLayout = {
    start: docks.start.map(others),
    end: docks.end.map(others),
    floating: others(docks.floating),
  }
  // Indexes are the column as it was: taking the panel out mustn't shift where it lands.
  if ('floating' in to) next.floating.push(id)
  else if ('tab' in to) next[to.side][to.group]?.push(id)
  else next[to.side].splice(Math.max(0, Math.min(to.at ?? next[to.side].length, next[to.side].length)), 0, [id])
  for (const side of SIDES) next[side] = next[side].filter((group) => group.length)
  return next
}
