import type { Component } from 'vue'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from 'reka-ui'

/** The Reka UI parts a menu's items are drawn with: a dropdown menu's, or a menubar's, which take the same items. */
export interface MenuParts {
  Content: Component
  SubContent: Component
  Group: Component
  Item: Component
  CheckboxItem: Component
  ItemIndicator: Component
  Label: Component
  RadioGroup: Component
  RadioItem: Component
  Separator: Component
  Sub: Component
  SubTrigger: Component
}

export const DROPDOWN_MENU_PARTS: MenuParts = {
  Content: DropdownMenuContent,
  SubContent: DropdownMenuSubContent,
  Group: DropdownMenuGroup,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  ItemIndicator: DropdownMenuItemIndicator,
  Label: DropdownMenuLabel,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem,
  Separator: DropdownMenuSeparator,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
}
