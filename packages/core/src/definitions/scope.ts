import type { RepeatPosition } from '../types'

export const NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9]*$/

export const NAME_RULE = 'a name of letters and digits, starting with a letter'

// A widget reads these itself, so a source by one of them would never be reached.
export const RESERVED_SOURCES: Readonly<Record<string, string>> = {
  item: 'is the current item of a Repeat',
  repeat: 'is where the current item sits in its Repeat',
  state: 'is the widget’s own state',
  props: 'is what a component is given',
  fetch: 'is what a widget fetches',
}

// `state.toggle.open` flips `open`, so no state can be called it.
export const STATE_TOGGLE = 'toggle'

export const repeatPosition = (index: number, count: number): RepeatPosition => ({
  index,
  number: index + 1,
  first: index === 0,
  last: index === count - 1,
  count,
})
