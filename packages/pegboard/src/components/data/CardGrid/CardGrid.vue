<script setup lang="ts">
import type { CardGridProps } from './scripts/CardGrid.types'

withDefaults(defineProps<CardGridProps>(), { columns: 3, as: 'div' })
</script>

<template>
  <component :is="as" data-slot="root" :class="['card-grid', ui?.root]" :style="{ '--card-grid-columns': columns }">
    <slot />
  </component>
</template>

<style scoped src="./styles/CardGrid.css"></style>
