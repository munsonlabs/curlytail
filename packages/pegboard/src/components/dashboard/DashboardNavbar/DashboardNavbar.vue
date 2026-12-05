<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import DashboardSidebarCollapse from '../DashboardSidebar/DashboardSidebarCollapse.vue'
import { provideNavbar, useDashboard, useInPanel } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardNavbarProps } from './scripts/DashboardNavbar.types'

withDefaults(defineProps<DashboardNavbarProps>(), { toggle: true, toggleSide: 'start' })
const slots = defineSlots<{
  leading?: () => unknown
  title?: () => unknown
  left?: () => unknown
  right?: () => unknown
  trailing?: () => unknown
}>()
const dashboard = useDashboard()
const { variant } = dashboard
// Outside a panel, it's the group's top bar, across the sidebar and the panels.
const placement = useInPanel() ? 'panel' : 'top'
if (placement === 'top') {
  dashboard.topBar.value = true
  onBeforeUnmount(() => (dashboard.topBar.value = false))
}
provideNavbar()
// Floating, its two ends are pills on the stage, as the playground's own bars are.
const pill = computed(() => placement === 'top' && variant.value === 'floating' && 'editor-bar editor-pill')
</script>

<template>
  <header data-slot="root" :class="['dashboard-navbar', ui?.root]" :data-variant="variant" :data-placement="placement">
    <div data-slot="start" :class="['dashboard-navbar-start', pill, ui?.start]">
      <span v-if="toggle || slots.leading" data-slot="leading" :class="['dashboard-navbar-leading', ui?.leading]">
        <DashboardSidebarCollapse v-if="toggle" :side="toggleSide" />
        <slot name="leading" />
      </span>
      <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['dashboard-navbar-icon', ui?.icon]" />
      <h1 v-if="title || slots.title" data-slot="title" :class="['dashboard-navbar-title', ui?.title]">
        <slot name="title">{{ title }}</slot>
      </h1>
      <div v-if="slots.left" data-slot="left" :class="['dashboard-navbar-left', ui?.left]"><slot name="left" /></div>
    </div>
    <div v-if="slots.right || slots.trailing" data-slot="end" :class="['dashboard-navbar-end', pill, ui?.end]">
      <div v-if="slots.right" data-slot="right" :class="['dashboard-navbar-right', ui?.right]"><slot name="right" /></div>
      <div v-if="slots.trailing" data-slot="trailing" :class="['dashboard-navbar-trailing', ui?.trailing]"><slot name="trailing" /></div>
    </div>
  </header>
</template>

<style scoped src="./styles/DashboardNavbar.css"></style>
