import type { BaseToasterProps } from '../../BaseToaster/scripts/BaseToaster.types'
import type { BaseDirection } from '../../../../types/base'
import type { Labels } from '../../../../types/labels'
import type { AppScheme } from '../../../../types/page'

export interface BaseAppProps {
  dir?: BaseDirection
  toaster?: BaseToasterProps
  tooltipDelay?: number
  labels?: Partial<Labels>
  accent?: string
  contained?: boolean
  scheme?: AppScheme
  ui?: { root?: string; portals?: string }
}
