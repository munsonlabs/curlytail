<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, watchEffect, type Ref } from 'vue'
import DashboardNav from '../DashboardNav/DashboardNav.vue'
import DashboardResizeHandle from '../DashboardResizeHandle/DashboardResizeHandle.vue'
import DashboardTabBar from './DashboardTabBar.vue'
import { useLabels } from '../../../composables/useLabels'
import { provideRail, useDashboard } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardNavItem } from '../../../types/dashboard'
import type { DashboardSidebarProps, DashboardSidebarSlots } from './scripts/DashboardSidebar.types'

const props = withDefaults(defineProps<DashboardSidebarProps>(), {
  id: 'sidebar',
  side: 'start',
  minSize: 200,
  maxSize: 360,
  defaultSize: 240,
  mobile: 'rail',
})
const collapsed = defineModel<boolean | null>('collapsed', { default: null })
const emit = defineEmits<{ select: [item: DashboardNavItem, event: Event] }>()
const slots = defineSlots<DashboardSidebarSlots>()

/** The rail's width in px, for where a drag folds it: `--dashboard-sidebar-rail-width`'s 3.5rem. */
const RAIL_WIDTH = 56

const labels = useLabels()
const dashboard = useDashboard()
const width = dashboard.keep(`${props.id}:width`, props.defaultSize)
const keptCollapsed = dashboard.keep(`${props.id}:collapsed`, false)
if (collapsed.value === null) collapsed.value = keptCollapsed.value
watch(collapsed, (folded) => (keptCollapsed.value = !!folded))

const dragging = ref(false)
const forced = computed(() => dashboard.narrow.value && props.mobile === 'rail')
const tabs = computed(() => dashboard.narrow.value && props.mobile === 'tabs')
const rail = computed(() => forced.value || (props.collapsible && !!collapsed.value))
const variant = computed(() => props.variant ?? dashboard.variant.value)
const shownWidth = computed(() => Math.min(props.maxSize, Math.max(props.minSize, width.value)))

provideRail(rail)
dashboard.sidebar.value = {
  collapsible: computed(() => props.collapsible && !dashboard.narrow.value),
  forced,
  collapsed: collapsed as Ref<boolean>,
}
watchEffect(() => (dashboard.tabs.value = tabs.value))
onBeforeUnmount(() => {
  dashboard.sidebar.value = undefined
  dashboard.tabs.value = false
})

function resize(wanted: number) {
  const steppedOutOfRail = rail.value && !dragging.value && wanted > RAIL_WIDTH
  if (steppedOutOfRail) {
    collapsed.value = false
    return
  }
  if (props.collapsible && wanted < (props.minSize + RAIL_WIDTH) / 2) {
    collapsed.value = true
    return
  }
  collapsed.value = false
  width.value = Math.round(Math.min(props.maxSize, Math.max(props.minSize, wanted)))
}

function reset() {
  width.value = props.defaultSize
  collapsed.value = false
}
</script>

<template>
  <DashboardTabBar v-if="tabs" :items="items ?? []" :as="as" :ui="ui" @select="(item, event) => emit('select', item, event)">
    <template v-if="slots.header" #header><slot name="header" :collapsed="false" /></template>
    <template v-if="!items && slots.default" #default><slot :collapsed="false" /></template>
    <template v-if="slots.footer" #footer><slot name="footer" :collapsed="false" /></template>
  </DashboardTabBar>
  <div
    v-else
    data-slot="root"
    :class="['dashboard-sidebar', ui?.root]"
    :data-side="side"
    :data-variant="variant"
    :data-narrow="dashboard.narrow.value || undefined"
    :data-rail="rail || undefined"
    :data-dragging="dragging || undefined"
    :style="{ '--dashboard-sidebar-size': `${shownWidth}px` }"
  >
    <div v-if="slots.header" data-slot="header" :class="['dashboard-sidebar-header', ui?.header]">
      <slot name="header" :collapsed="rail" />
    </div>
    <div data-slot="body" :class="['dashboard-sidebar-body', ui?.body]">
      <slot :collapsed="rail">
        <DashboardNav v-if="items" :items="items" :as="as" :label="label" @select="(item, event) => emit('select', item, event)" />
      </slot>
    </div>
    <div v-if="slots.footer" data-slot="footer" :class="['dashboard-sidebar-footer', ui?.footer]">
      <slot name="footer" :collapsed="rail" />
    </div>
    <DashboardResizeHandle
      v-if="resizable && !dashboard.narrow.value"
      v-model:dragging="dragging"
      :size="rail ? RAIL_WIDTH : shownWidth"
      :min="collapsible ? RAIL_WIDTH : minSize"
      :max="maxSize"
      :label="labels.dashboardSidebarResize"
      :edge="side === 'start' ? 'end' : 'start'"
      @resize="resize"
      @reset="reset"
    />
  </div>
</template>

<style scoped src="./styles/DashboardSidebar.css"></style>
