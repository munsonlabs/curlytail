import type { DeviceId, DevicePlatform } from '../../../../../types/devices'

export interface DeviceFrameProps {
  device?: DeviceId
  tilted?: boolean
  platform?: DevicePlatform
  label?: string
  zoom?: 'fit' | number
  spin?: number
  /** Drawn edge to edge, the status bar and island over it, as an app shows a page saying `viewport-fit=cover`. */
  cover?: boolean
  ui?: { body?: string; screen?: string; status?: string; content?: string }
}
