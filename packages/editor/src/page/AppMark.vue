<script setup lang="ts">
import { type Component, computed } from 'vue'
import { injectHost } from '../host/host'
import CurlytailMark from './CurlytailMark.vue'

const props = withDefaults(defineProps<{ mark?: Component | null }>(), { mark: undefined })
const branding = injectHost()?.branding
const shown = computed(() => (props.mark !== undefined ? props.mark : branding?.mark.value))
</script>

<template>
  <component :is="shown" v-if="shown" />
  <span v-else-if="shown === null" class="app-mark-unknown" aria-hidden="true" />
  <CurlytailMark v-else />
</template>

<style scoped>
.app-mark-unknown {
  display: inline-block;
  aspect-ratio: 1;
}
</style>
