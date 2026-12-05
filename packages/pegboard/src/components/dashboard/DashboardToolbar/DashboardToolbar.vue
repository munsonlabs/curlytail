<script setup lang="ts">
import { computed } from 'vue'
import { useDashboard, useInPanel } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardToolbarProps } from './scripts/DashboardToolbar.types'

defineProps<DashboardToolbarProps>()
const slots = defineSlots<{ default?: () => unknown; left?: () => unknown; right?: () => unknown }>()
const { variant } = useDashboard()
// On the stage, floating or inset, what it holds sits in pills, as a toolbar over a canvas does; inside a page's
// panel, the panel is already the surface, so it's a plain row.
const placement = useInPanel() ? 'panel' : 'stage'
const pill = computed(() => placement === 'stage' && variant.value !== 'flush' && 'editor-bar editor-pill')
</script>

<template>
  <div data-slot="root" :class="['dashboard-toolbar', ui?.root]" :data-variant="variant" :data-placement="placement">
    <div data-slot="left" :class="['dashboard-toolbar-left', (slots.left || slots.default) && pill, ui?.left]">
      <slot name="left"><slot /></slot>
    </div>
    <div v-if="slots.right" data-slot="right" :class="['dashboard-toolbar-right', pill, ui?.right]"><slot name="right" /></div>
  </div>
</template>

<style scoped src="./styles/DashboardToolbar.css"></style>
