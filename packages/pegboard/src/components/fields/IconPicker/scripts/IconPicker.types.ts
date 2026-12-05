/** An icon as a picker offers it, searched by name and then by tag; `mark` a small icon on its corner. */
export interface IconItem {
  name: string
  tags: string[]
  mark?: string
  markLabel?: string
}

/** An icon a picker is given: a name, or a name with its tags and mark. */
export type IconGiven = string | { name: string; tags?: string[]; mark?: string; markLabel?: string }

/** Classes for `IconPicker`'s parts, by their `data-slot`s. */
export interface IconPickerUi {
  root?: string
  glyph?: string
  name?: string
  trailingIcon?: string
  content?: string
  list?: string
  search?: string
  typed?: string
  grid?: string
  item?: string
  note?: string
}

export interface IconPickerProps {
  icons: IconGiven[]
  label?: string
  placeholder?: string
  searchPlaceholder?: string
  typedName?: RegExp
  limit?: number
  loading?: boolean
  loadingLabel?: string
  note?: string
  ui?: IconPickerUi
}
