import type { PickedImage } from '../../../../types/fields'

/** Classes for `ImagePicker`'s parts, by their `data-slot`s: its button is a `BaseButton`, `base`. */
export interface ImagePickerUi {
  base?: string
  content?: string
  head?: string
  title?: string
  grid?: string
  item?: string
  empty?: string
}

export interface ImagePickerProps {
  images: PickedImage[]
  label?: string
  title?: string
  accept?: string
  uploading?: boolean
  busy?: boolean
  empty?: string
  ui?: ImagePickerUi
}
