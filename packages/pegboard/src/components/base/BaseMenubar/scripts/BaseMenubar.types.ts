import type { BaseFloating, BaseMenuItems, BaseMenuParts } from '../../../../types/base'

/** One of a menubar's menus: its name on the bar, and its items, in a dropdown menu's shape. */
export interface BaseMenubarMenu {
  label: string
  items: BaseMenuItems
  disabled?: boolean
}

export interface BaseMenubarProps {
  menus: BaseMenubarMenu[]
  content?: BaseFloating
  loop?: boolean
  portal?: boolean
  ui?: BaseMenuParts & { trigger?: string }
}
