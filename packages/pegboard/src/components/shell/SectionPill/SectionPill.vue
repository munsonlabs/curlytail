<script setup lang="ts">
import type { SectionPillProps } from './scripts/SectionPill.types'

withDefaults(defineProps<SectionPillProps>(), { as: 'h2' })
const slots = defineSlots<{ default?: () => unknown; control?: () => unknown }>()
</script>

<template>
  <div data-slot="root" :class="['section-pill', ui?.root]">
    <component :is="as" data-slot="heading" :class="['section-pill-heading', ui?.heading]" :data-counted="count !== undefined || undefined">
      <slot>{{ label }}</slot>
      <span v-if="count !== undefined" data-slot="count" :class="['section-pill-count', ui?.count]">{{ count }}</span>
    </component>
    <div v-if="slots.control" data-slot="control" :class="['section-pill-control', ui?.control]"><slot name="control" /></div>
  </div>
</template>

<style scoped src="./styles/SectionPill.css"></style>
