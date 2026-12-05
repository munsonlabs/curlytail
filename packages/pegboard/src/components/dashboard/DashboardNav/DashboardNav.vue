<script setup lang="ts">
import { computed } from 'vue'
import { NavigationMenuList, NavigationMenuRoot } from 'reka-ui'
import DashboardNavEntry from './DashboardNavEntry.vue'
import { useLabels } from '../../../composables/useLabels'
import { useRail } from '../DashboardGroup/scripts/useDashboard'
import type { DashboardNavItem } from '../../../types/dashboard'
import type { DashboardNavProps } from './scripts/DashboardNav.types'

const props = withDefaults(defineProps<DashboardNavProps>(), { collapsed: undefined })
const emit = defineEmits<{ select: [item: DashboardNavItem, event: Event] }>()

const labels = useLabels()
const rail = useRail()
const shownAsRail = computed(() => props.collapsed ?? rail.value)
</script>

<template>
  <NavigationMenuRoot
    :aria-label="label ?? labels.dashboardNav"
    orientation="vertical"
    data-slot="root"
    :class="['dashboard-nav', ui?.root]"
    :data-collapsed="shownAsRail || undefined"
  >
    <NavigationMenuList data-slot="list" :class="['dashboard-nav-list', ui?.list]">
      <template v-for="(item, index) in items" :key="`${index}-${item.label}`">
        <li v-if="item.type === 'label'" data-slot="label" :class="['dashboard-nav-label', ui?.label]" :aria-hidden="shownAsRail || undefined">
          <template v-if="!shownAsRail">{{ item.label }}</template>
        </li>
        <DashboardNavEntry
          v-else
          :item="item"
          :collapsed="shownAsRail"
          :as="as"
          :ui="ui"
          @select="(selected, event) => emit('select', selected, event)"
        />
      </template>
    </NavigationMenuList>
  </NavigationMenuRoot>
</template>

<style scoped src="./styles/DashboardNav.css"></style>
<style src="./styles/DashboardNav.flyout.css"></style>
