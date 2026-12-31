import { describe, expect, it } from 'vite-plus/test'
import { DEVICES, deviceFor, deviceOf, onPlatform, outerSize, roomFor, safeAreaOf } from '@/features/devices/scripts/devices'

describe('the devices a page is shown on', () => {
  it('turn as the room widens: a phone, on its side, a tablet, on its side, each from halfway to its own width', () => {
    expect(DEVICES.map((d) => d.id)).toEqual(['phone', 'phone-landscape', 'tablet', 'tablet-landscape'])
    DEVICES.forEach((device, i) => {
      expect(deviceFor(device.room)).toBe(device)
      if (i) expect(deviceFor((DEVICES[i - 1].room + device.room) / 2 - 1)).toBe(DEVICES[i - 1])
    })
    expect(deviceFor(0)).toBe(DEVICES[0])
    expect(deviceFor(5000)).toBe(DEVICES.at(-1))
  })

  it('fit a window narrower than a device wants', () => {
    const tablet = deviceOf('tablet')
    const side = deviceOf('tablet-landscape')
    expect(roomFor(side, 1200)).toBe(1200)
    expect(roomFor(tablet, 2000)).toBe(tablet.room)
    // With a tablet on its side only as wide as the window, it's still halfway from upright.
    expect(deviceFor((tablet.room + 1200) / 2, 1200)).toBe(side)
  })

  it('know a device by its id, and a phone for any other', () => {
    expect(deviceOf('tablet').kind).toBe('tablet')
    expect(deviceOf('watch').id).toBe('phone')
  })

  it('measure a device whole, its screen and its body, the long way across when on its side', () => {
    expect(outerSize(deviceOf('phone'))).toEqual({ width: 422, height: 894 })
    expect(outerSize(deviceOf('phone-landscape'))).toEqual({ width: 894, height: 422 })
  })

  it('are an Android phone on Android, the long way across on its side, and an iPhone otherwise', () => {
    expect(onPlatform(deviceOf('phone'), 'android').screen).toEqual({ width: 412, height: 915 })
    expect(onPlatform(deviceOf('phone-landscape'), 'android').screen).toEqual({ width: 915, height: 412 })
    expect(onPlatform(deviceOf('phone'), 'ios').screen).toEqual(deviceOf('phone').screen)
    // A tablet keeps its size: only its chrome is Android's.
    expect(onPlatform(deviceOf('tablet'), 'android')).toMatchObject({ platform: 'android', screen: deviceOf('tablet').screen })
  })

  it('keep a page drawn edge to edge clear of the status bar, the island or camera and the home bar, on either side', () => {
    expect(safeAreaOf(onPlatform(deviceOf('phone'), 'ios'))).toEqual({ top: 54, right: 0, bottom: 34, left: 0 })
    expect(safeAreaOf(onPlatform(deviceOf('phone-landscape'), 'ios'))).toEqual({ top: 0, right: 52, bottom: 21, left: 52 })
    expect(safeAreaOf(onPlatform(deviceOf('phone'), 'android'))).toEqual({ top: 38, right: 0, bottom: 24, left: 0 })
    expect(safeAreaOf(onPlatform(deviceOf('tablet'), 'android'))).toEqual({ top: 32, right: 0, bottom: 20, left: 0 })
  })
})
