import type { ChoiceItem, ChoiceValue } from './EditorChoice.types'

/** One choice in `EditorChoicesMenu`: its items, the one chosen, and what picking one does. */
export interface ChoiceGroup<Value = ChoiceValue> {
  items: ChoiceItem<Value>[]
  value: Value
  choose(value: Value): void
}

export interface EditorChoicesMenuProps {
  groups: ChoiceGroup[]
  label: string
  icon?: string
  text?: string
}
