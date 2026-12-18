<script setup lang="ts">
import type { EntranceProps } from './scripts/Entrance.types'

withDefaults(defineProps<EntranceProps>(), { motion: 'rise', as: 'div', delay: undefined })
</script>

<template>
  <component
    :is="as"
    data-slot="root"
    :class="['entrance', ui?.root]"
    :data-motion="motion"
    :style="delay === undefined ? undefined : { '--entrance-delay': `${delay}ms` }"
  >
    <slot />
  </component>
</template>

<style scoped src="./styles/Entrance.css"></style>
