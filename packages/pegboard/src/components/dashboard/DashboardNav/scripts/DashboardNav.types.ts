import type { Component } from 'vue'
import type { DashboardNavItem } from '../../../../types/dashboard'

export interface DashboardNavParts {
  root?: string
  list?: string
  label?: string
  item?: string
  children?: string
  link?: string
  linkIcon?: string
  linkLabel?: string
  linkBadge?: string
  linkChevron?: string
}

export interface DashboardNavProps {
  items: DashboardNavItem[]
  collapsed?: boolean
  as?: string | Component
  label?: string
  ui?: DashboardNavParts
}
