<script setup lang="ts">
import { computed } from 'vue'
import { usePageScheme } from '@curlytail/pegboard'
import {
  DeviceFrame,
  FRAME_ALLOW,
  IosAppChrome,
  MaterialAppChrome,
  deviceOf,
  onPlatform,
  type DeviceId,
  type DevicePlatform,
} from '@curlytail/pegboard/devices'

const props = withDefaults(
  defineProps<{
    src: string
    reload?: number
    device?: DeviceId
    platform?: DevicePlatform
    tilted?: boolean
    zoom?: 'fit' | number
    spin?: number
  }>(),
  { reload: 0, device: 'phone', platform: 'ios', tilted: false, zoom: 'fit', spin: 0 },
)
defineEmits<{ scale: [scale: number] }>()

const shape = computed(() => onPlatform(deviceOf(props.device), props.platform))
const wide = computed(() => shape.value.kind === 'tablet' || !!shape.value.landscape)
// Material's destinations: a rail on a tablet; on a phone its short bar, labels beside icons when it's on its side.
const navigation = computed(() => (shape.value.kind === 'tablet' ? 'rail' : shape.value.landscape ? 'bar-start' : 'bar'))
// The page's prefers-color-scheme is the frame's color-scheme: the studio's light or dark, not the device's.
const scheme = usePageScheme()
</script>

<template>
  <DeviceFrame
    :device="device"
    :platform="platform"
    :tilted="tilted"
    :zoom="zoom"
    :spin="spin"
    :label="`The page on a ${shape.label}`"
    @scale="$emit('scale', $event)"
  >
    <MaterialAppChrome v-if="platform === 'android'" :navigation="navigation">
      <iframe
        :key="`${src}#${reload}`"
        :src="src"
        class="phone-preview-page"
        :style="{ colorScheme: scheme }"
        title="The page"
        :allow="FRAME_ALLOW"
      />
    </MaterialAppChrome>
    <IosAppChrome v-else :wide="wide" :landscape="!!shape.landscape">
      <iframe
        :key="`${src}#${reload}`"
        :src="src"
        class="phone-preview-page"
        :style="{ colorScheme: scheme }"
        title="The page"
        :allow="FRAME_ALLOW"
      />
    </IosAppChrome>
  </DeviceFrame>
</template>

<style scoped>
.phone-preview-page {
  display: block;
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
  background: var(--editor-surface);
}
</style>
