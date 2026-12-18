import { allHold, dataReader, matchDefinition } from '../definitions/match.js'
import { sectionsOf } from './sections.js'

const idOf = (item) => (typeof item === 'object' && item !== null ? item.id : undefined)

/** The id of the widget that draws `item`: the first of `definitions` whose `match` holds for it. */
export const widgetOf = (item, definitions) => matchDefinition(item, definitions)?.id

/** Whether `fill` takes `item`: its `where` holds for the item's data, and one of its `widgets`, if it lists any, draws it. */
function takesBy(fill, definitions) {
  return (item) => {
    if (!allHold(fill?.where, dataReader(item))) return false
    return !fill?.widgets?.length || fill.widgets.some((entry) => entry.widget === widgetOf(item, definitions))
  }
}

// A full-width item is taken on top of what the slot takes, so the slot still gets as many of the rest.
function takenBy(slot, left, takes, isFull) {
  const wanted = slot.fill?.take ?? 1
  const taken = []
  let counted = 0
  for (const item of left) {
    if (counted >= wanted) break
    if (!takes(item)) continue
    taken.push(item)
    if (!isFull(item)) counted++
  }
  return taken
}

/** A slot's items in parts: each full-width item a part of its own, the rest grouped between them. */
function splitAround(items, isFull) {
  if (!items.some(isFull)) return [{ items }]
  const parts = []
  for (const item of items) {
    const last = parts.at(-1)
    if (isFull(item)) parts.push({ items: [item], full: true })
    else if (last && !last.full) last.items.push(item)
    else parts.push({ items: [item] })
  }
  return parts.map((part, index) => ({ ...part, part: index }))
}

/**
 * Where each item goes: `{ slot, items, section, pass?, part?, full? }` for each slot that took any, top to bottom.
 * A slot takes from what's left: its `pin`, else up to `fill.take` (1) of the items its `fill` takes. A repeating
 * section goes round again while items last, or `repeat` times. `definitions` say which widget draws an item, for
 * `fill.widgets` and the layout's full `widths`.
 */
export function placeItems(layout, items, { showEmpty = false, definitions = [] } = {}) {
  const left = [...items]
  const isFull = (item) => layout.widths?.[widgetOf(item, definitions)] === 'full'
  const take = (slot) => {
    const taken = slot.pin !== undefined ? left.filter((item) => idOf(item) === slot.pin).slice(0, 1) : takenBy(slot, left, takesBy(slot.fill, definitions), isFull)
    for (const item of taken) left.splice(left.indexOf(item), 1)
    return taken
  }
  const placements = (slot, where) => splitAround(take(slot), isFull).map((part) => ({ slot, ...part, ...where }))

  const placed = []
  sectionsOf(layout).forEach((section, index) => {
    if (!section.repeat) {
      for (const slot of section.slots) placed.push(...placements(slot, { section: index }).filter((one) => one.items.length || showEmpty))
      return
    }
    const times = section.repeat === true ? Infinity : section.repeat
    for (let pass = 0; section.slots.length && pass < times; pass++) {
      const round = section.slots.flatMap((slot) => placements(slot, { section: index, pass }))
      placed.push(...round.filter((one) => one.items.length || (pass === 0 && showEmpty)))
      if (!round.some((one) => one.items.length)) break
    }
  })
  return placed
}
