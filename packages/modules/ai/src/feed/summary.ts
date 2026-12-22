import { choicesIn } from './choices'
import type { Counted, FeedSummary, KeyOf, ListOfOthers } from './types'

const MAX_CHOICES = 12
const MAX_TAGS = 40
/** A tag on fewer items than this is one item's own (a topic, a writer), not a way of drawing it. */
const MIN_TAGGED = 3

interface Tally {
  tagged: boolean
  values: Map<string, number>
}

/** How many items have each value, at each path, counting an item once however often it has one. */
function tally(items: readonly unknown[]): Map<string, Tally> {
  const paths = new Map<string, Tally>()
  for (const item of items) {
    const seen = new Set<string>()
    for (const [path, value, tagged] of choicesIn(item)) {
      if (seen.has(`${path}\n${value}`)) continue
      seen.add(`${path}\n${value}`)
      const at = paths.get(path) ?? paths.set(path, { tagged, values: new Map() }).get(path)!
      at.values.set(value, (at.values.get(value) ?? 0) + 1)
    }
  }
  return paths
}

const byCount = (values: Map<string, number>) => [...values].sort((a, b) => b[1] - a[1])
const total = (values: Map<string, number>) => [...values.values()].reduce((sum, count) => sum + count, 0)
const counted = (pairs: [string, number][]): Counted => Object.fromEntries(pairs)

/** A field with a few values, shared between items: not one that's the same on all of them, nor one each has its own of. */
function isSwitch({ tagged, values }: Tally, count: number): boolean {
  if (tagged || values.size > MAX_CHOICES) return false
  const same = values.size === 1 && total(values) === count
  const unique = values.size > 1 && [...values.values()].every((n) => n === 1)
  return !same && !unique
}

const sharedTags = ({ values }: Tally, count: number) =>
  byCount(values)
    .filter(([, n]) => n >= MIN_TAGGED && n < count)
    .slice(0, MAX_TAGS)

function listsOfOthers<Item>(items: readonly Item[], keyOf: KeyOf<Item>): ListOfOthers[] {
  const keys = new Set(
    items
      .map(keyOf)
      .filter((key) => key != null)
      .map(String),
  )
  const lists = new Map<string, Set<Item>>()
  for (const item of items) {
    for (const [path, value, tagged] of choicesIn(item)) if (tagged && keys.has(value)) lists.set(path, (lists.get(path) ?? new Set()).add(item))
  }
  return [...lists].map(([path, holders]) => ({ path, samples: holders.size }))
}

const idOf = (item: unknown) => (item as { id?: unknown } | null)?.id

/**
 * A feed's items summed up: how many, the fields that switch between a few values (`type`: article 127, video 10), the
 * words several share in a list (`entry.classes`), and the lists that name other items by `keyOf` (their `id`).
 */
export function summariseFeed<Item>(items: readonly Item[], keyOf: KeyOf<Item> = idOf): FeedSummary {
  const paths = tally(items)
  return {
    samples: items.length,
    fields: [...paths].filter(([, at]) => isSwitch(at, items.length)).map(([path, at]) => ({ path, values: counted(byCount(at.values)) })),
    tags: [...paths]
      .filter(([, at]) => at.tagged)
      .map(([path, at]) => ({ path, values: counted(sharedTags(at, items.length)) }))
      .filter((tags) => Object.keys(tags.values).length),
    lists: listsOfOthers(items, keyOf),
  }
}
