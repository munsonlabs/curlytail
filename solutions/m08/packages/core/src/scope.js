/**
 * The names a widget reads values under that aren't the kit's sources: one place for them, so the renderer, the
 * validator and `createKit` agree. Nothing here is Vue.
 */

/** The current item of the innermost Repeat: `item.title`. */
export const ITEM_SOURCE = 'item'

/** Where the current item sits in its Repeat: `repeat.first`, `repeat.number`. */
export const REPEAT_SOURCE = 'repeat'

/** The ids a kit's sources can't take, and why: a widget reads these itself, so a source by that name would never be reached. */
export const RESERVED_SOURCES = {
  [ITEM_SOURCE]: 'is the current item of a Repeat',
  [REPEAT_SOURCE]: 'is where the current item sits in its Repeat',
  state: "is the widget's own state",
}

/** The `repeat.*` fields: where the current item sits in its Repeat. */
export const positionFields = {
  index: { type: 'number', description: 'Position from 0' },
  number: { type: 'number', description: 'Position from 1' },
  first: { type: 'boolean', description: 'The first item' },
  last: { type: 'boolean', description: 'The last item' },
  count: { type: 'number', description: 'How many items are shown' },
}

/** The `repeat.*` values for the item at `index` of `count`. */
export const repeatPosition = (index, count) => ({ index, number: index + 1, first: index === 0, last: index === count - 1, count })
