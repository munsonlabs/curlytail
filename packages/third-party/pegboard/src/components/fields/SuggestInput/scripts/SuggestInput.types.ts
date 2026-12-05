import type { BaseFieldParts } from '../../../../types/base'

export interface SuggestInputProps {
  items?: string[]
  swatch?: (item: string) => string
  ui?: BaseFieldParts & { content?: string; list?: string; item?: string; itemSwatch?: string; itemLabel?: string; itemCheck?: string }
}
