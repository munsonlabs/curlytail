import type { DashboardVariant } from '../../../../types/dashboard'

export interface DashboardGroupProps {
  storageKey?: string
  persistent?: boolean
  narrowBelow?: number
  variant?: DashboardVariant
  ui?: { root?: string }
}
