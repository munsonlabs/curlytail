import { choicesIn } from './choices'
import { summariseFeed } from './summary'
import type { FeedSummary, KeyOf } from './types'

const featuresIn = ({ fields, tags }: FeedSummary) =>
  new Set([...fields, ...tags].flatMap(({ path, values }) => Object.keys(values).map((value) => `${path}=${value}`)))

const featuresOf = (item: unknown, wanted: Set<string>) =>
  new Set(
    choicesIn(item)
      .map(([path, value]) => `${path}=${value}`)
      .filter((feature) => wanted.has(feature)),
  )

/**
 * At most `most` of `items`, showing between them as much of what the feed has as they can: each one picked is the one
 * showing the most not shown yet, so twenty of a feed's items show its lists, its headers and each way of drawing one,
 * not its first twenty articles. With `feedOf` (an item's feed, when they're from several), its feed is one more thing
 * to show, so every feed has some in.
 */
export function spreadOf<Item>(items: readonly Item[], most: number, keyOf?: KeyOf<Item>, feedOf?: (item: Item) => string | undefined): Item[] {
  if (items.length <= most) return [...items]
  const wanted = featuresIn(summariseFeed(items, keyOf))
  const fromFeed = (item: Item) => (feedOf?.(item) ? [`feed:${feedOf(item)}`] : [])
  const left = new Map(items.map((item) => [item, new Set([...featuresOf(item, wanted), ...fromFeed(item)])]))
  const shown = new Set<string>()
  const picked: Item[] = []
  const news = (features: Set<string>) => [...features].filter((feature) => !shown.has(feature)).length
  while (picked.length < most && left.size) {
    const [best, features] = [...left].reduce((a, b) => (news(b[1]) > news(a[1]) ? b : a))
    if (!news(features)) break
    picked.push(best)
    left.delete(best)
    features.forEach((feature) => shown.add(feature))
  }
  return [...picked, ...[...left.keys()].slice(0, most - picked.length)]
}
