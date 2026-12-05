import type { BaseMenuParts } from '../../../../types/base'

/** One thing a context menu offers: `color: 'error'` for one that destroys. */
export interface ContextMenuItem {
  label: string
  icon?: string
  kbds?: string[]
  color?: string
  disabled?: boolean
  onSelect?: () => void
}

/** What a right-click opens the menu on: an element, or a function answering it once it's drawn. */
export type ContextMenuTarget = HTMLElement | null | undefined | (() => HTMLElement | null | undefined)

export interface ContextMenuProps {
  target?: ContextMenuTarget
  items: ContextMenuItem[][]
  when?: (event: MouseEvent | PointerEvent) => boolean
  title?: string
  ui?: Pick<BaseMenuParts, 'content' | 'separator' | 'item' | 'itemLeadingIcon' | 'itemLabel' | 'itemTrailingKbds'>
}
