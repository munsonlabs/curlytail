<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger, NavigationMenuItem } from 'reka-ui'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import DashboardNav from './DashboardNav.vue'
import DashboardNavLink from './DashboardNavLink.vue'
import { useCurrentPlace } from './scripts/useCurrentPlace'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import type { DashboardNavItem } from '../../../types/dashboard'
import type { DashboardNavParts } from './scripts/DashboardNav.types'

const props = defineProps<{ item: DashboardNavItem; collapsed: boolean; as?: string | Component; ui?: DashboardNavParts }>()
const emit = defineEmits<{ select: [item: DashboardNavItem, event: Event] }>()

const beside = useDrawnSide('end' as const)
const railTip = computed(() => ({ side: beside.value, sideOffset: 8 }))
const flyout = computed(() => ({ side: beside.value, align: 'start' as const, sideOffset: 8 }))
const place = useCurrentPlace()
const holdsCurrent = computed(() => place.holdsCurrent(props.item.children ?? []))
const open = ref(props.item.defaultOpen ?? holdsCurrent.value)
watch(holdsCurrent, (holds) => {
  if (holds) open.value = true
})
const flyoutOpen = ref(false)

function selectChild(child: DashboardNavItem, event: Event) {
  flyoutOpen.value = false
  emit('select', child, event)
}
</script>

<template>
  <NavigationMenuItem v-if="!item.children?.length" data-slot="item" :class="['dashboard-nav-item', ui?.item]">
    <BaseTooltip :text="item.label" :content="railTip" :disabled="!collapsed">
      <DashboardNavLink :item="item" :variant="collapsed ? 'rail' : 'row'" :as="as" :ui="ui" @select="emit('select', item, $event)" />
    </BaseTooltip>
  </NavigationMenuItem>

  <NavigationMenuItem v-else-if="collapsed" data-slot="item" :class="['dashboard-nav-item', ui?.item]">
    <BasePopover v-model:open="flyoutOpen" :content="flyout" :ui="{ content: 'dashboard-nav-flyout' }">
      <BaseTooltip :text="item.label" :content="railTip">
        <DashboardNavLink :item="item" variant="rail" :holds-current="holdsCurrent" :as="as" :ui="ui" />
      </BaseTooltip>
      <template #content>
        <DashboardNav :items="item.children!" :label="item.label" :collapsed="false" :as="as" :ui="ui" @select="selectChild" />
      </template>
    </BasePopover>
  </NavigationMenuItem>

  <CollapsibleRoot v-else v-model:open="open" as-child>
    <NavigationMenuItem data-slot="item" :class="['dashboard-nav-item', ui?.item]">
      <CollapsibleTrigger as-child>
        <DashboardNavLink :item="item" variant="row" :open="open" :holds-current="holdsCurrent && !open" :as="as" :ui="ui" />
      </CollapsibleTrigger>
      <CollapsibleContent as="ul" data-slot="children" :class="['dashboard-nav-children', ui?.children]">
        <DashboardNavEntry
          v-for="(child, index) in item.children"
          :key="`${index}-${child.label}`"
          :item="child"
          :collapsed="false"
          :as="as"
          :ui="ui"
          @select="(selected, event) => emit('select', selected, event)"
        />
      </CollapsibleContent>
    </NavigationMenuItem>
  </CollapsibleRoot>
</template>

<style scoped src="./styles/DashboardNavEntry.css"></style>
