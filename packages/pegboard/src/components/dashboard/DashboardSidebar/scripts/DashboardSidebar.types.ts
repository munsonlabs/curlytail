import type { Component } from 'vue'
import type { DashboardMobile, DashboardNavItem, DashboardSide, DashboardVariant } from '../../../../types/dashboard'

export interface DashboardSidebarProps {
  id?: string
  items?: DashboardNavItem[]
  as?: string | Component
  side?: DashboardSide
  resizable?: boolean
  collapsible?: boolean
  minSize?: number
  maxSize?: number
  defaultSize?: number
  mobile?: DashboardMobile
  variant?: DashboardVariant
  label?: string
  ui?: { root?: string; header?: string; body?: string; footer?: string; tabs?: string; more?: string }
}

export interface DashboardSidebarSlots {
  header?: (props: { collapsed: boolean }) => unknown
  default?: (props: { collapsed: boolean }) => unknown
  footer?: (props: { collapsed: boolean }) => unknown
}

export interface DashboardSidebarCollapseProps {
  side?: DashboardSide
  ui?: { base?: string }
}
