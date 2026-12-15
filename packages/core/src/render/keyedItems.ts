export const idOf = (item: unknown): unknown => (typeof item === 'object' && item !== null ? (item as { id?: unknown }).id : undefined)

// A list's items with a key each for Vue: an item's id while no other in the list has it, else its place, as two can
// share one (a feed page overlapping the last). Keyed by id, an item put in at the top doesn't hand the rest its data.
// The key names the id's type, so an id 1 and an id "1", told apart here, never share one.
export function keyedItems<Item>(items: readonly Item[]): { item: Item; key: string }[] {
  const ids = items.map(idOf)
  const isOwn = (id: unknown) => (typeof id === 'string' || typeof id === 'number') && ids.indexOf(id) === ids.lastIndexOf(id)
  return items.map((item, index) => ({ item, key: isOwn(ids[index]) ? `${typeof ids[index]}:${String(ids[index])}` : `at:${index}` }))
}
