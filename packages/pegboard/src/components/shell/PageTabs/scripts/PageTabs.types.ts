import type { BaseLinkTo } from '../../../../types/base'

/** A page among the tabs: where it is (`to`), and `current` when the page is there without a router to say so. */
export interface PageTab {
  id?: string
  label: string
  icon?: string
  to: BaseLinkTo
  count?: number
  current?: boolean
}

/** How far the tabs have folded for room: `0` whole, `1` their icons, `2` one menu showing the page you're on. */
export type PageTabsFold = 0 | 1 | 2

export interface PageTabsProps {
  items: PageTab[]
  label?: string
  folded?: PageTabsFold
  glide?: string
  ui?: { root?: string; highlight?: string; tab?: string; count?: string; menu?: string }
}
