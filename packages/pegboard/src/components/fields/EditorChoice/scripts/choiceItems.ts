import type { ChoiceItem } from './EditorChoice.types'

/**
 * A choice's items as a `BaseDropdownMenu`'s, the chosen one checked, picking one calling `choose(value)`: for a
 * menu of one choice (`EditorChoice`), of several (`EditorChoicesMenu`), or a submenu of a ⋯ menu.
 */
export const choiceItems = <Value>(items: ChoiceItem<Value>[], value: Value, choose: (value: Value) => void) =>
  items.map((item) => ({
    label: item.label,
    icon: item.icon,
    class: item.turned ? 'editor-choice-turned' : undefined,
    type: 'checkbox' as const,
    checked: item.value === value,
    onSelect: () => choose(item.value),
  }))
