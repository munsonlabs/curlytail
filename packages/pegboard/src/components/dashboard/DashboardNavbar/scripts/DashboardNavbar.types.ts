import type { DashboardSide } from '../../../../types/dashboard'

export interface DashboardNavbarProps {
  title?: string
  icon?: string
  toggle?: boolean
  toggleSide?: DashboardSide
  ui?: {
    root?: string
    start?: string
    end?: string
    icon?: string
    title?: string
    leading?: string
    left?: string
    right?: string
    trailing?: string
  }
}
