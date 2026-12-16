<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorChoice, EditorPill } from '@curlytail/pegboard'
import { DeviceFrame, IosAppChrome, MaterialAppChrome, type DeviceId, type DevicePlatform } from '@curlytail/pegboard/devices'

const device = ref<DeviceId>('phone')
const platform = ref<DevicePlatform>('ios')
const tilted = ref(false)
const spin = ref(0)

const DEVICES = [
  { value: 'phone', label: 'Phone', icon: 'i-lucide-smartphone' },
  { value: 'phone-landscape', label: 'Phone, on its side', icon: 'i-lucide-smartphone', turned: true },
  { value: 'tablet', label: 'Tablet', icon: 'i-lucide-tablet' },
  { value: 'tablet-landscape', label: 'Tablet, on its side', icon: 'i-lucide-tablet', turned: true },
]
const PLATFORMS = [
  { value: 'ios', label: 'iOS', icon: 'i-lucide-apple' },
  { value: 'android', label: 'Android', icon: 'i-lucide-bot' },
]
const wide = () => device.value !== 'phone'
const navigation = () => (device.value.startsWith('tablet') ? 'rail' : device.value === 'phone' ? 'bar' : 'bar-start')
</script>

<template>
  <div class="devices-page">
    <EditorPill>
      <EditorChoice v-model="device" :items="DEVICES" label="Device" />
      <EditorChoice v-model="platform" :items="PLATFORMS" label="Platform" />
      <BaseButton
        :icon="tilted ? 'i-lucide-rotate-3d' : 'i-lucide-square'"
        color="neutral"
        variant="ghost"
        :label="tilted ? 'Tilted' : 'Flat'"
        @click="tilted = !tilted"
      />
      <BaseButton icon="i-lucide-refresh-cw" color="neutral" variant="ghost" aria-label="Spin it in" @click="spin++" />
    </EditorPill>
    <div class="devices-room">
      <DeviceFrame :device="device" :platform="platform" :tilted="tilted" :spin="spin" label="A page on a device">
        <IosAppChrome v-if="platform === 'ios'" :wide="wide()" :landscape="device.endsWith('landscape')">
          <div class="devices-screen">What the app draws goes here.</div>
        </IosAppChrome>
        <MaterialAppChrome v-else :navigation="navigation()">
          <div class="devices-screen">What the app draws goes here.</div>
        </MaterialAppChrome>
      </DeviceFrame>
    </div>
  </div>
</template>

<style scoped>
.devices-page {
  display: grid;
  flex: 1;
  grid-template-rows: auto 1fr;
  justify-items: center;
  gap: 1rem;
  min-height: 0;
  padding: 1rem;
}
.devices-room {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 0;
}
.devices-screen {
  padding: 1rem;
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
