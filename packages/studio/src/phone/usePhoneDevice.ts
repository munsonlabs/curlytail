import { computed, onScopeDispose, ref } from 'vue'
import { useStored } from '@curlytail/pegboard'
import { DEVICES, type DeviceId, type DevicePlatform, deviceFor, deviceOf, roomFor } from '@curlytail/pegboard/devices'

export const PLATFORMS: { value: DevicePlatform; label: string }[] = [
  { value: 'ios', label: 'iOS' },
  { value: 'android', label: 'Android' },
]
export const ZOOMS = [0.5, 0.75, 1]
// The panel keeps this much of the window either side.
const MARGIN = 24

// Remembered in this browser: how someone likes to look at the app’s page, not anything a library keeps.
export function usePhoneDevice() {
  const deviceId = useStored<DeviceId>('curlytail-phone-device', 'phone')
  const platform = useStored<DevicePlatform>('curlytail-phone-platform', 'ios')
  const tilted = useStored('curlytail-phone-3d', true)
  const zoom = useStored<'fit' | number>('curlytail-phone-zoom', 'fit')

  const device = computed(() => deviceOf(deviceId.value))
  const onWhat = computed(() => (platform.value === 'android' ? `an Android ${device.value.label}` : `a ${device.value.label}`))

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

  return { deviceId, device, platform, tilted, zoom, onWhat, width, dragged, resize, release, step }
}
