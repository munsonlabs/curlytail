import type { FieldSpec, RepeatPosition } from '../types'

export const repeatPosition = (index: number, count: number): RepeatPosition => ({
  index,
  number: index + 1,
  first: index === 0,
  last: index === count - 1,
  count,
})

// What `repeatPosition` gives each item, typed for an editor: a field added to one is added to the other.
export const REPEAT_FIELDS: Record<string, FieldSpec> = {
  index: { type: 'number', description: 'Where the item sits, from 0' },
  number: { type: 'number', description: 'Where the item sits, from 1' },
  first: { type: 'boolean', description: 'Whether it’s the first item' },
  last: { type: 'boolean', description: 'Whether it’s the last item' },
  count: { type: 'number', description: 'How many items are drawn' },
}
