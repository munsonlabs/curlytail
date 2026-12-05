<script setup lang="ts">
import { DeviceFrame, IosAppChrome } from '@munsonlabs/pegboard/devices'
</script>

<template>
  <div class="devices-preview">
    <DeviceFrame device="phone" platform="ios" label="A page on a phone">
      <IosAppChrome>
        <div class="devices-preview-screen">What the app draws goes here.</div>
      </IosAppChrome>
    </DeviceFrame>
  </div>
</template>

<style scoped>
.devices-preview {
  display: grid;
  place-items: center;
  width: 30rem;
  height: 17rem;
}
.devices-preview-screen {
  padding: 1rem;
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
