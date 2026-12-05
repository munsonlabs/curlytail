import type { BaseFloating, BaseMenuItems, BaseMenuParts } from '../../../../types/base'

/** Where a menu is a sheet from the bottom: on a phone (`narrow`), or nowhere (`never`). */
export type BaseMenuSheetWhen = 'narrow' | 'never'

export interface BaseDropdownMenuProps {
  items?: BaseMenuItems
  title?: string
  sheet?: BaseMenuSheetWhen
  content?: BaseFloating
  modal?: boolean
  disabled?: boolean
  portal?: boolean
  ui?: BaseMenuParts
}
