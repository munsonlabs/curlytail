import type { BaseLinkTo } from '../../../../types/base'

/** A step of a breadcrumb: where it goes (`to` or `href`) or what picking it does; the last is where the page is. */
export interface BaseBreadcrumbItem {
  label: string
  icon?: string
  to?: BaseLinkTo
  href?: string
  onSelect?: (event: MouseEvent) => unknown
}

export interface BaseBreadcrumbProps {
  items: BaseBreadcrumbItem[]
  separator?: string
  label?: string
  ui?: { root?: string; list?: string; item?: string; link?: string; current?: string; separator?: string }
}
