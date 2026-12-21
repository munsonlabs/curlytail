import type { Ref } from 'vue'
import type { BaseAvatarProps } from '../components/base/BaseAvatar/scripts/BaseAvatar.types'
import type { BaseButtonProps } from '../components/base/BaseButton/scripts/BaseButton.types'

/** A base part's colour, each a token: `neutral` is the ink and greys, the rest `--editor-<colour>`. */
export type BaseColour = 'primary' | 'neutral' | 'error' | 'warning' | 'success' | 'info'

export type BaseSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export type BaseOrientation = 'horizontal' | 'vertical'

/** Which way a line of text runs: left to right, or right to left (Arabic, Hebrew). */
export type BaseDirection = 'ltr' | 'rtl'

/** Where a link goes: an address, or a route as vue-router's `RouterLink` takes one (`{ name: 'settings' }`). */
export type BaseLinkTo = string | Record<string, unknown>

/** A button drawn from data (an empty state's actions, a toast's): its props, and what clicking it does. */
export interface BaseAction extends BaseButtonProps {
  onClick?: (event: MouseEvent) => unknown
  [attribute: string]: unknown
}

/** A side of what a floating part is for, as drawn, as Reka UI places it: `left` is the left either way the page reads. */
export type BaseSide = 'top' | 'right' | 'bottom' | 'left'

/** Where a line of text starts and ends: the left and right left to right, the other way round right to left. */
export type BaseLineSide = 'start' | 'end'

/** An edge of the screen something slides in from: `start` and `end` as the line of text runs. */
export type BaseScreenEdge = 'top' | 'bottom' | BaseLineSide

export type BaseAlign = 'start' | 'center' | 'end'

/** Where a floating part sits against what it's for, as Reka UI's content takes it, and anything else its content takes. */
export interface BaseFloating {
  side?: BaseSide
  align?: BaseAlign
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
  [option: string]: unknown
}

/** An element, or anything with a box, that a floating part is placed against instead of its trigger. */
export interface BaseReference {
  getBoundingClientRect: () => DOMRect
}

/**
 * A menu's item, `type` makes it a label, a separator, a checkbox or a radio (`checked`; a group's radios are one
 * choice), `children` a submenu, `color: 'error'` one that destroys, `to` a link, `avatar` a picture in front.
 */
export interface BaseMenuItem {
  label?: string
  description?: string
  icon?: string
  avatar?: BaseAvatarProps
  kbds?: string[]
  color?: BaseColour
  type?: 'label' | 'separator' | 'checkbox' | 'radio'
  checked?: boolean
  disabled?: boolean
  class?: string
  children?: BaseMenuItem[] | BaseMenuItem[][]
  to?: BaseLinkTo
  target?: string
  onSelect?: (event: Event) => unknown
  onUpdateChecked?: (checked: boolean) => unknown
}

/** A menu item that asks before it acts (`useConfirmItem`): its label, and what it asks once it's picked. */
export interface ConfirmMenuItem extends Omit<BaseMenuItem, 'label' | 'onSelect'> {
  label: string
  question?: string
}

/** A menu's items: one list, or groups of them with a line between each. */
export type BaseMenuItems = BaseMenuItem[] | BaseMenuItem[][]

/** Where a menu's parts are named, for `ui`'s classes: the dropdown is `content`, the phone's sheet `sheet`, each row an `item`. */
export interface BaseMenuParts {
  content?: string
  sheet?: string
  viewport?: string
  group?: string
  label?: string
  separator?: string
  item?: string
  itemLeadingIcon?: string
  itemLeadingAvatar?: string
  itemWrapper?: string
  itemLabel?: string
  itemDescription?: string
  itemTrailing?: string
  itemTrailingIcon?: string
  itemTrailingKbds?: string
}

export interface BaseDialogParts {
  overlay?: string
  content?: string
  header?: string
  wrapper?: string
  title?: string
  description?: string
  close?: string
  body?: string
  footer?: string
}

export type BaseFieldVariant = 'outline' | 'soft' | 'subtle' | 'ghost' | 'none'

/** Where a field's parts are named, for `ui`'s classes: the `<input>` is `base`, its icons sit in `leading` and `trailing`. */
export interface BaseFieldParts {
  root?: string
  base?: string
  leading?: string
  leadingIcon?: string
  trailing?: string
  trailingIcon?: string
}

/** What a form field tells the input inside it: its id, what describes it, whether it's in error, and its size. */
export interface BaseFormFieldContext {
  id: string
  describedBy: Ref<string | undefined>
  invalid: Ref<boolean>
  size: Ref<BaseSize | undefined>
}

/** A toast: what `useToaster().add` takes. */
export interface BaseToast {
  id: string
  title?: string
  description?: string
  icon?: string
  color?: BaseColour
  duration?: number
  close?: boolean
  actions?: BaseAction[]
  open: boolean
}

export type BaseToastInput = Partial<BaseToast>

/** `useToaster`'s answer: a `BaseApp`'s toasts, and what adds, changes and takes them away. */
export interface Toaster {
  toasts: Ref<BaseToast[]>
  /** How many are kept at once, the oldest going first: its `BaseToaster`'s `max`. */
  limit: Ref<number>
  add: (toast: BaseToastInput) => BaseToast
  update: (id: string, toast: BaseToastInput) => void
  remove: (id: string) => void
  clear: () => void
}

export type BaseSelectValue = string | number

/** An option: `type` makes it a group's label or a line instead. */
export interface BaseSelectItem {
  label?: string
  value?: BaseSelectValue
  icon?: string
  description?: string
  disabled?: boolean
  type?: 'label' | 'separator'
}

/** A select's options: strings (each its own label), items, or groups of them with a line between each. */
export type BaseSelectItems = (string | BaseSelectItem)[] | (string | BaseSelectItem)[][]

/** A select's parts, for `ui`'s classes: its button's (as a field's), and its list's. */
export interface BaseSelectParts extends Omit<BaseFieldParts, 'root'> {
  value?: string
  placeholder?: string
  content?: string
  viewport?: string
  group?: string
  label?: string
  separator?: string
  item?: string
  itemLeadingIcon?: string
  itemWrapper?: string
  itemLabel?: string
  itemDescription?: string
  itemTrailing?: string
  itemTrailingIcon?: string
}
