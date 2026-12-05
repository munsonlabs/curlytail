import type { PickedImage } from '../../../../types/fields'

/** Classes for `ImageTile`'s parts, by their `data-slot`s. */
export interface ImageTileUi {
  root?: string
  pick?: string
  picture?: string
  name?: string
  remove?: string
}

export interface ImageTileProps {
  image: PickedImage
  selected?: boolean
  busy?: boolean
  ui?: ImageTileUi
}
