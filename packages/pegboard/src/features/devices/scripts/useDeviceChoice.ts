import { computed, onScopeDispose, ref } from 'vue'
import { useStored } from '../../../composables/useStored'
import type { DeviceId, DevicePlatform } from '../../../types/devices'
import { DEVICES, deviceFor, deviceOf, roomFor } from './devices'

export const DEVICE_PLATFORMS: { value: DevicePlatform; label: string }[] = [
  { value: 'ios', label: 'iOS' },
  { value: 'android', label: 'Android' },
]
export const DEVICE_ZOOMS = [0.5, 0.75, 1]
// A panel keeps this much of the window either side.
const MARGIN = 24

/**
 * The device someone looks at a page on, remembered in this browser under `key`: which, its platform, turned in 3D,
 * zoom, and the width of a panel it's in, dragged or as the device needs.
 */
export function useDeviceChoice(key: string) {
  const deviceId = useStored<DeviceId>(`${key}-device`, 'phone')
  const platform = useStored<DevicePlatform>(`${key}-platform`, 'ios')
  const tilted = useStored(`${key}-3d`, true)
  const zoom = useStored<'fit' | number>(`${key}-zoom`, 'fit')
  const device = computed(() => deviceOf(deviceId.value))

  const windowWidth = ref(window.innerWidth)
  const measure = () => (windowWidth.value = window.innerWidth)
  window.addEventListener('resize', measure)
  onScopeDispose(() => window.removeEventListener('resize', measure))
  const available = computed(() => windowWidth.value - MARGIN)
  const dragged = ref<number>()
  const width = computed(() => dragged.value ?? roomFor(device.value, available.value))

  function resize(to: number) {
    dragged.value = Math.max(DEVICES[0]!.room * 0.75, Math.min(available.value, to))
    deviceId.value = deviceFor(dragged.value, available.value).id
  }
  const release = () => (dragged.value = undefined)
  function step(by: number) {
    const next = DEVICES[DEVICES.indexOf(device.value) + by]
    if (next) deviceId.value = next.id
  }

  return { deviceId, device, platform, tilted, zoom, width, dragged, resize, release, step }
}
