/** A font as a picker offers it: `name` what it's called, `stack` what's set (`Inter, system-ui, sans-serif`). */
export interface FontItem {
  name: string
  stack: string
}

/** A font a picker is given: a name, its own stack, or a name and a stack. */
export type FontGiven = string | { name: string; stack?: string }

/** Classes for `FontPicker`'s parts, by their `data-slot`s. */
export interface FontPickerUi {
  root?: string
  name?: string
  trailingIcon?: string
  content?: string
  list?: string
  search?: string
  items?: string
  item?: string
  itemLabel?: string
  itemCheck?: string
  empty?: string
}

export interface FontPickerProps {
  fonts: FontGiven[]
  label?: string
  placeholder?: string
  ui?: FontPickerUi
}
