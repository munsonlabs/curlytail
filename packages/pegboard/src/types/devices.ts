import type { Size } from './canvas'

export type DeviceId = 'phone' | 'phone-landscape' | 'tablet' | 'tablet-landscape'

export type DevicePlatform = 'ios' | 'android'

/** The body round a device's screen, in CSS pixels. */
export interface DeviceBody {
  bezel: number
  radius: number
  screenRadius: number
}

export interface Device {
  id: DeviceId
  kind: 'phone' | 'tablet'
  label: string
  icon: string
  landscape?: boolean
  screen: Size
  body: DeviceBody
  /** How wide the room showing it should be. */
  room: number
}

export interface PlatformDevice extends Device {
  platform: DevicePlatform
}

/** The room a device's own parts take at each edge of its screen, in CSS pixels: what a page drawn edge to edge keeps clear of. */
export interface SafeArea {
  top: number
  right: number
  bottom: number
  left: number
}
