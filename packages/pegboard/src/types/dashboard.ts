import type { BaseLineSide, BaseLinkTo } from './base'

/**
 * A place a dashboard's nav goes to: `to` (a route, or an address) or `href`, or only `onSelect`. `type: 'label'` makes
 * it a heading over the items after it; `children` a group that opens under it, or beside the rail.
 */
export interface DashboardNavItem {
  label: string
  shortLabel?: string
  icon?: string
  to?: BaseLinkTo
  href?: string
  target?: string
  badge?: string | number
  active?: boolean
  disabled?: boolean
  type?: 'label'
  children?: DashboardNavItem[]
  defaultOpen?: boolean
  onSelect?: (event: Event) => unknown
}

/** How a sidebar draws itself on a phone: as its icon rail, or as a bar of tabs at the bottom. */
export type DashboardMobile = 'rail' | 'tabs'

/** Which side a sidebar is on, as the line of text runs: `start` is the left, and right to left the right. */
export type DashboardSide = BaseLineSide

/** How a dashboard's sidebar and panels sit: rounded panels floating on the stage, the page alone raised beside a sidebar flush on it, or one flat surface cut by hairlines. */
export type DashboardVariant = 'floating' | 'inset' | 'flush'
