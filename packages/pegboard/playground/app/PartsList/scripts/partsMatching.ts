interface Searchable {
  name: string
  from: string
  api: string[]
}

/** The groups with only the parts whose name, or a name they document, has `words` in it; a group with none is left out. */
export function partsMatching<Group extends { items: Searchable[] }>(groups: Group[], words: string): Group[] {
  const wanted = words.trim().toLowerCase()
  if (!wanted) return groups
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => `${item.name} ${item.from} ${item.api.join(' ')}`.toLowerCase().includes(wanted)),
    }))
    .filter((group) => group.items.length)
}
