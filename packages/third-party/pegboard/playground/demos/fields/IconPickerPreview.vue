<script setup lang="ts">
import { IconTile } from '@munsonlabs/pegboard'

const ICONS = ['star', 'house', 'heart', 'sun', 'moon', 'cloud', 'bell', 'bookmark', 'camera', 'calendar']
</script>

<template>
  <div class="icon-picker-preview">
    <IconTile v-for="icon in ICONS" :key="icon" :name="icon" :icon="`i-lucide-${icon}`" :selected="icon === 'star'" />
  </div>
</template>

<style scoped>
.icon-picker-preview {
  display: grid;
  grid-template-columns: repeat(5, 4rem);
  gap: 0.25rem;
}
</style>
