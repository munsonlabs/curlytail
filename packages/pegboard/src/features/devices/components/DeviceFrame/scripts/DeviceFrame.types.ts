import type { DeviceId, DevicePlatform } from '../../../../../types/devices'

export interface DeviceFrameProps {
  device?: DeviceId
  tilted?: boolean
  platform?: DevicePlatform
  label?: string
  zoom?: 'fit' | number
  spin?: number
  ui?: { body?: string; screen?: string; status?: string; content?: string }
}
