<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { useLabels } from '../../../composables/useLabels'
import { useDashboard } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardSidebarCollapseProps } from './scripts/DashboardSidebar.types'

const props = withDefaults(defineProps<DashboardSidebarCollapseProps>(), { side: 'start' })

const labels = useLabels()
const dashboard = useDashboard()
const sidebar = computed(() => dashboard.sidebar.value)
const shown = computed(() => !!sidebar.value?.collapsible.value)
const folded = computed(() => !!sidebar.value?.collapsed.value)
const name = computed(() => (folded.value ? labels.value.dashboardSidebarExpand : labels.value.dashboardSidebarCollapse))
const drawnSide = useDrawnSide(() => props.side)
const icon = computed(() => (drawnSide.value === 'left' ? 'i-lucide-panel-left' : 'i-lucide-panel-right'))

function toggle() {
  if (sidebar.value) sidebar.value.collapsed.value = !folded.value
}
</script>

<template>
  <BaseTooltip v-if="shown" :text="name">
    <BaseButton
      :icon="icon"
      color="neutral"
      variant="ghost"
      size="sm"
      :aria-label="name"
      :aria-expanded="!folded"
      data-slot="base"
      :class="['dashboard-sidebar-collapse', ui?.base]"
      @click="toggle"
    />
  </BaseTooltip>
</template>

<style scoped src="./styles/DashboardSidebarCollapse.css"></style>
