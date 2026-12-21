<script setup lang="ts">
import { WALK } from './scripts/walk'
import type { MarkTrailProps } from './scripts/MarkTrail.types'

withDefaults(defineProps<MarkTrailProps>(), { steps: () => WALK })
</script>

<template>
  <div data-slot="root" :class="['mark-trail', ui?.root]" :data-walking="walking || undefined" aria-hidden="true">
    <component
      :is="mark"
      v-for="(step, at) in steps"
      :key="at"
      data-slot="print"
      :class="['mark-trail-print', ui?.print]"
      :style="{
        left: `${step.x * 100}%`,
        top: `${step.y * 100}%`,
        width: `${step.size}px`,
        height: `${step.size}px`,
        rotate: `${step.turn}deg`,
        '--mark-trail-step': at,
      }"
    />
  </div>
</template>

<style scoped src="./styles/MarkTrail.css"></style>
