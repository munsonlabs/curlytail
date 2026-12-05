import type { InsertGroup, InsertItem } from './InsertPanel.types'

/**
 * What an insert panel offers, by group: each group `{ label, hint?, items }`, each item `{ label, keywords?, … }`,
 * searched by its label and its keywords.
 */

const plain = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/**
 * Whether an item is one a search is for: its label or one of its keywords has `wanted` in it.
 * @param wanted already plain: lowercase, without accents
 */
const isFor = (item: InsertItem, wanted: string) => [item.label, ...(item.keywords ?? [])].some((word) => plain(word).includes(wanted))

/**
 * The groups with only the items a search is for, ignoring case and accents, and none left empty: every group with
 * items for no query.
 */
export function searchInsertGroups<Item extends InsertItem>(groups: InsertGroup<Item>[], query: string): InsertGroup<Item>[] {
  const wanted = plain(query.trim())
  return groups
    .map((group) => (wanted ? { ...group, items: group.items.filter((item) => isFor(item, wanted)) } : group))
    .filter((group) => group.items.length)
}

/** What tells an item apart from the others in its group: its `key`, or else its label. */
export const insertKey = (item: InsertItem) => item.key ?? item.label
