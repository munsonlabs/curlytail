/** A field's values, each with how many items have it: `{ article: 127, video: 10 }`. */
export type Counted = Record<string, number>

/** A field that switches between a few values (a kind, a flag, a size), at its path (`entry.type`). */
export interface SwitchField {
  path: string
  values: Counted
}

/** A list of words several items share (`entry.classes`), each with how many have it. */
export interface SharedTags {
  path: string
  values: Counted
}

/** A list whose words are other items' keys (`entry.ids`), and how many items have one. */
export interface ListOfOthers {
  path: string
  samples: number
}

/** What `summariseFeed` says of a feed. */
export interface FeedSummary {
  samples: number
  fields: SwitchField[]
  tags: SharedTags[]
  lists: ListOfOthers[]
}

/** An item's key, which a list naming others names it by. */
export type KeyOf<Item> = (item: Item) => unknown
