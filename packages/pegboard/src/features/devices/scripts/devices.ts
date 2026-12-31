import type { Size } from '../../../types/canvas'
import type { Device, DevicePlatform, PlatformDevice, SafeArea } from '../../../types/devices'

const PHONE = { kind: 'phone', icon: 'i-lucide-smartphone', body: { bezel: 10, radius: 60, screenRadius: 50 } } as const
const TABLET = { kind: 'tablet', icon: 'i-lucide-tablet', body: { bezel: 18, radius: 34, screenRadius: 18 } } as const
// In the order a widening room passes through them; a screen is in CSS pixels, what the page is laid out at.
export const DEVICES: Device[] = [
  { ...PHONE, id: 'phone', label: 'phone', screen: { width: 402, height: 874 }, room: 560 },
  { ...PHONE, id: 'phone-landscape', label: 'phone on its side', landscape: true, screen: { width: 874, height: 402 }, room: 960 },
  { ...TABLET, id: 'tablet', label: 'tablet', screen: { width: 820, height: 1180 }, room: 1100 },
  { ...TABLET, id: 'tablet-landscape', label: 'tablet on its side', landscape: true, screen: { width: 1180, height: 820 }, room: 1440 },
]

/**
 * An Android phone in place of the iPhone: a Pixel's screen in CSS pixels, squarer corners and a thinner body. A tablet
 * keeps its size, and only its chrome changes.
 */
const ANDROID_PHONE = { screen: { width: 412, height: 915 }, body: { bezel: 9, radius: 46, screenRadius: 38 } }

/** `device` as it is on `platform`, `ios` or `android`: the same device, its phone an Android one on Android. */
export function onPlatform(device: Device, platform: DevicePlatform): PlatformDevice {
  if (platform !== 'android') return { ...device, platform: 'ios' }
  if (device.kind !== 'phone') return { ...device, platform }
  const { width, height } = ANDROID_PHONE.screen
  return { ...device, platform, body: ANDROID_PHONE.body, screen: device.landscape ? { width: height, height: width } : { width, height } }
}

export const deviceOf = (id: string): Device => DEVICES.find((device) => device.id === id) ?? DEVICES[0]

/** The safe area of `device`: its status bar and island or camera, its home bar, and on its side the island's edge. */
export function safeAreaOf(device: PlatformDevice): SafeArea {
  if (device.kind === 'tablet') return { top: 32, right: 0, bottom: 20, left: 0 }
  const android = device.platform === 'android'
  if (device.landscape) return android ? { top: 0, right: 0, bottom: 24, left: 40 } : { top: 0, right: 52, bottom: 21, left: 52 }
  return android ? { top: 38, right: 0, bottom: 24, left: 0 } : { top: 54, right: 0, bottom: 34, left: 0 }
}

/** How wide a room to show `device` in: its own `room`, or all there is (`available`) when that's less. */
export const roomFor = (device: Device, available = Infinity) => Math.min(device.room, available)

/**
 * The device a room `width` wide shows, where there's `available` at most: each from halfway between the one
 * before's room and its own, so widening it turns the phone on its side, then a tablet, then that.
 */
export function deviceFor(width: number, available = Infinity): Device {
  let shown = DEVICES[0]
  for (let i = 1; i < DEVICES.length; i++) {
    const from = (roomFor(DEVICES[i - 1], available) + roomFor(DEVICES[i], available)) / 2
    if (width >= from) shown = DEVICES[i]
  }
  return shown
}

/** A device's whole size: its screen and its body round it. */
export const outerSize = ({ screen, body }: Device): Size => ({ width: screen.width + body.bezel * 2, height: screen.height + body.bezel * 2 })
