<script setup lang="ts">
import { computed, ref } from 'vue'
import DashboardResizeHandle from '../DashboardResizeHandle/DashboardResizeHandle.vue'
import { provideCardVariant } from '../../data/Card/scripts/cardVariant'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { providePanel, useDashboard } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardPanelProps } from './scripts/DashboardPanel.types'

const props = withDefaults(defineProps<DashboardPanelProps>(), { minSize: 240, maxSize: 480, defaultSize: 320 })
defineSlots<{ header?: () => unknown; default?: () => unknown; footer?: () => unknown }>()

const labels = useLabels()
const dashboard = useDashboard()
const width = props.id ? dashboard.keep(`${props.id}:width`, props.defaultSize) : ref(props.defaultSize)
const sized = computed(() => props.resizable && !dashboard.narrow.value)
const shownWidth = computed(() => Math.min(props.maxSize, Math.max(props.minSize, width.value)))
const handleName = computed(() => fillLabel(labels.value.dashboardPanelResize, { panel: props.label ?? props.id ?? '' }))

const variant = dashboard.variant
providePanel()
provideCardVariant(() => (variant.value === 'flush' ? 'outline' : 'subtle'))

const resize = (wanted: number) => (width.value = Math.round(Math.min(props.maxSize, Math.max(props.minSize, wanted))))
</script>

<template>
  <div
    data-slot="root"
    :class="['dashboard-panel', ui?.root]"
    :data-variant="variant"
    :data-sized="sized || undefined"
    :style="sized ? { '--dashboard-panel-size': `${shownWidth}px` } : undefined"
  >
    <div v-if="$slots.header" data-slot="header" :class="['dashboard-panel-header', ui?.header]"><slot name="header" /></div>
    <div data-slot="body" :class="['dashboard-panel-body', ui?.body]"><slot /></div>
    <div v-if="$slots.footer" data-slot="footer" :class="['dashboard-panel-footer', ui?.footer]"><slot name="footer" /></div>
    <DashboardResizeHandle
      v-if="sized"
      :size="shownWidth"
      :min="minSize"
      :max="maxSize"
      :label="handleName"
      edge="end"
      @resize="resize"
      @reset="width = defaultSize"
    />
  </div>
</template>

<style scoped src="./styles/DashboardPanel.css"></style>
