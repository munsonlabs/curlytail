import type { DeviceId, DevicePlatform } from '../../../../../types/devices'

export interface DevicePanelProps {
  /** What's shown, on its title and as the panel's name. */
  title: string
  icon?: string
  /** What it's shown as, before the device: `What readers get` reads `What readers get, on a phone.` */
  lead: string
  /** Where its choice of device is remembered in this browser (`useDeviceChoice`). */
  storageKey: string
  /** The page, for Open; none hides it. */
  src?: string
  /** `false` leaves what's behind it to be worked on, with no overlay, open till it's closed. */
  modal?: boolean
}

/** What's on the device, given to its slot: draw the page with these. */
export interface DevicePanelScreen {
  device: DeviceId
  platform: DevicePlatform
  tilted: boolean
  zoom: 'fit' | number
  spin: number
  reload: number
  onScale: (scale: number) => void
}
