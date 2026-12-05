/** Classes for `IconTile`'s parts, by their `data-slot`s. */
export interface IconTileUi {
  root?: string
  glyph?: string
  name?: string
  mark?: string
}

export interface IconTileProps {
  name: string
  icon?: string
  mark?: string
  markLabel?: string
  selected?: boolean
  ui?: IconTileUi
}
