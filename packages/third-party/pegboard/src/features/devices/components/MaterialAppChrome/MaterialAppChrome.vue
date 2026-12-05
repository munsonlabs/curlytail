<script setup lang="ts">
import type { MaterialAppChromeProps } from './scripts/MaterialAppChrome.types'

withDefaults(defineProps<MaterialAppChromeProps>(), {
  navigation: 'bar',
})

const TABS = [58, 84, 62, 78, 70, 66, 88]
const DESTINATIONS = 5
</script>

<template>
  <div data-slot="root" class="material-app-chrome" :data-navigation="navigation">
    <nav v-if="navigation === 'rail'" data-slot="rail" :class="['material-app-chrome-rail', ui?.rail]" aria-hidden="true">
      <span class="material-app-chrome-icon material-app-chrome-shape material-app-chrome-rail-menu" />
      <span v-for="item in DESTINATIONS" :key="item" class="material-app-chrome-destination">
        <span class="material-app-chrome-pill" :data-on="item === 1 || undefined">
          <span class="material-app-chrome-icon material-app-chrome-shape" :data-on="item === 1 || undefined" />
        </span>
        <span class="material-app-chrome-label material-app-chrome-shape" />
      </span>
    </nav>

    <div data-slot="main" :class="['material-app-chrome-main', ui?.main]">
      <div data-slot="topBar" :class="['material-app-chrome-top-bar', ui?.topBar]" aria-hidden="true">
        <span v-if="navigation !== 'rail'" class="material-app-chrome-icon material-app-chrome-shape" />
        <span class="material-app-chrome-title material-app-chrome-shape" />
        <span class="material-app-chrome-actions">
          <span class="material-app-chrome-icon material-app-chrome-shape" />
          <span class="material-app-chrome-icon material-app-chrome-shape" />
        </span>
      </div>
      <div data-slot="tabs" :class="['material-app-chrome-tabs', ui?.tabs]" aria-hidden="true">
        <span v-for="(width, i) in TABS" :key="i" class="material-app-chrome-tab" :data-on="i === 0 || undefined">
          <span class="material-app-chrome-tab-label material-app-chrome-shape" :data-on="i === 0 || undefined" :style="{ width: `${width}px` }" />
        </span>
      </div>

      <slot />

      <nav v-if="navigation !== 'rail'" data-slot="bar" :class="['material-app-chrome-bar', ui?.bar]" aria-hidden="true">
        <span v-for="item in DESTINATIONS" :key="item" class="material-app-chrome-destination">
          <span class="material-app-chrome-pill" :data-on="item === 1 || undefined">
            <span class="material-app-chrome-icon material-app-chrome-shape" :data-on="item === 1 || undefined" />
            <span v-if="navigation === 'bar-start'" class="material-app-chrome-label material-app-chrome-shape" />
          </span>
          <span v-if="navigation === 'bar'" class="material-app-chrome-label material-app-chrome-shape" />
        </span>
      </nav>
    </div>
  </div>
</template>

<style scoped src="./styles/MaterialAppChrome.css"></style>
