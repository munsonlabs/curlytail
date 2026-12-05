<script setup lang="ts">
import { Separator } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseSeparatorProps } from './scripts/BaseSeparator.types'

withDefaults(defineProps<BaseSeparatorProps>(), { orientation: 'horizontal' })
const slots = defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <Separator :orientation="orientation" :decorative="decorative" data-slot="root" :class="['base-separator', ui?.root]">
    <div data-slot="border" :class="['base-separator-border', ui?.border]" />
    <template v-if="label || icon || slots.default">
      <div data-slot="container" :class="['base-separator-container', ui?.container]">
        <slot>
          <span v-if="label" data-slot="label" :class="['base-separator-label', ui?.label]">{{ label }}</span>
          <BaseIcon v-else-if="icon" :name="icon" data-slot="icon" :class="['base-separator-icon', ui?.icon]" />
        </slot>
      </div>
      <div data-slot="border" :class="['base-separator-border', ui?.border]" />
    </template>
  </Separator>
</template>

<style scoped src="./styles/BaseSeparator.css"></style>
