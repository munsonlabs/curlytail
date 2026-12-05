<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import { NavigationMenuItem, NavigationMenuList, NavigationMenuRoot } from 'reka-ui'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import DashboardNav from '../DashboardNav/DashboardNav.vue'
import DashboardNavLink from '../DashboardNav/DashboardNavLink.vue'
import { useCurrentPlace } from '../DashboardNav/scripts/useCurrentPlace'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import { useSheetTrigger } from '../../../composables/useSheetTrigger'
import { splitTabs } from './scripts/tabItems'
import type { DashboardNavItem } from '../../../types/dashboard'

const props = defineProps<{ items: DashboardNavItem[]; as?: string | Component; ui?: { tabs?: string; more?: string } }>()
const emit = defineEmits<{ select: [item: DashboardNavItem, event: Event] }>()
const slots = defineSlots<{ header?: () => unknown; default?: () => unknown; footer?: () => unknown }>()

const MORE_PLACE = { side: 'top' as const, align: 'end' as const, sideOffset: 10 }
const labels = useLabels()
const moreOpen = ref(false)
const split = computed(() => splitTabs(props.items, !!(slots.header || slots.default || slots.footer)))
const hasMore = computed(() => split.value.more.length > 0 || !!(slots.header || slots.default || slots.footer))
const { holdsCurrent } = useCurrentPlace()
const moreItem = computed<DashboardNavItem>(() => ({ label: labels.value.dashboardMore, icon: 'i-lucide-ellipsis' }))
// On a phone, More is a sheet, as every menu there is.
const narrow = useNarrowScreen()
const { remember, returnFocus } = useSheetTrigger()
const [DefineMore, ReuseMore] = createReusableTemplate()

function openMore(event: Event) {
  remember(event)
  moreOpen.value = true
}

function select(item: DashboardNavItem, event: Event) {
  moreOpen.value = false
  emit('select', item, event)
}
</script>

<template>
  <div data-slot="tabs" :class="['dashboard-tab-bar', ui?.tabs]">
    <DefineMore>
      <div v-if="slots.header" class="dashboard-tab-bar-more-header"><slot name="header" /></div>
      <div v-if="split.more.length || slots.default" class="dashboard-tab-bar-more-body">
        <slot><DashboardNav :items="split.more" :as="as" :collapsed="false" @select="select" /></slot>
      </div>
      <div v-if="slots.footer" class="dashboard-tab-bar-more-footer"><slot name="footer" /></div>
    </DefineMore>
    <NavigationMenuRoot :aria-label="labels.dashboardNav" orientation="horizontal" class="dashboard-tab-bar-nav editor-bar editor-float">
      <NavigationMenuList>
        <NavigationMenuItem v-for="(item, index) in split.tabs" :key="`${index}-${item.label}`" class="dashboard-tab-bar-item">
          <DashboardNavLink :item="item" variant="tab" :as="as" @select="select(item, $event)" />
        </NavigationMenuItem>
        <NavigationMenuItem v-if="hasMore" class="dashboard-tab-bar-item">
          <template v-if="narrow">
            <DashboardNavLink
              :item="moreItem"
              variant="tab"
              :holds-current="holdsCurrent(split.more)"
              aria-haspopup="dialog"
              :aria-expanded="moreOpen"
              @select="openMore"
            />
            <EditorSheet
              v-model:open="moreOpen"
              :title="labels.dashboardMore"
              :ui="{ body: ['dashboard-tab-bar-more-sheet', ui?.more].join(' ') }"
              :content="{ onCloseAutoFocus: returnFocus }"
            >
              <template #body><ReuseMore /></template>
            </EditorSheet>
          </template>
          <BasePopover v-else v-model:open="moreOpen" :content="MORE_PLACE" :ui="{ content: ['dashboard-tab-bar-more', ui?.more].join(' ') }">
            <DashboardNavLink :item="moreItem" variant="tab" :holds-current="holdsCurrent(split.more)" />
            <template #content><ReuseMore /></template>
          </BasePopover>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenuRoot>
  </div>
</template>

<style scoped src="./styles/DashboardTabBar.css"></style>
<style src="./styles/DashboardTabBar.more.css"></style>
