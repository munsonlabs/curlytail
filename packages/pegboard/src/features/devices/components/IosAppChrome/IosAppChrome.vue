<script setup lang="ts">
import type { IosAppChromeProps } from './scripts/IosAppChrome.types'

defineProps<IosAppChromeProps>()

const SECTIONS = [56, 88, 64, 82, 70, 76, 60, 92]
const TABS = 5
</script>

<template>
  <div data-slot="root" class="ios-app-chrome" :data-wide="wide || undefined" :data-landscape="landscape || undefined">
    <div data-slot="topBar" :class="['ios-app-chrome-top-bar', ui?.topBar]">
      <span class="ios-app-chrome-title ios-app-chrome-shape" />
      <span class="ios-app-chrome-actions ios-app-chrome-glass">
        <span class="ios-app-chrome-action ios-app-chrome-shape" />
        <span class="ios-app-chrome-action ios-app-chrome-shape" />
      </span>
    </div>
    <div data-slot="sections" :class="['ios-app-chrome-sections', ui?.sections]">
      <span
        v-for="(width, i) in SECTIONS"
        :key="i"
        class="ios-app-chrome-section ios-app-chrome-shape"
        :data-on="i === 0 || undefined"
        :style="{ width: `${width}px` }"
      />
    </div>

    <slot />

    <div data-slot="tabBar" :class="['ios-app-chrome-tab-bar ios-app-chrome-glass', ui?.tabBar]">
      <span v-for="tab in TABS" :key="tab" class="ios-app-chrome-tab" :data-on="tab === 1 || undefined">
        <span class="ios-app-chrome-tab-icon ios-app-chrome-shape" :data-on="tab === 1 || undefined" />
        <span class="ios-app-chrome-tab-label ios-app-chrome-shape" />
      </span>
    </div>
  </div>
</template>

<style scoped src="./styles/IosAppChrome.css"></style>
