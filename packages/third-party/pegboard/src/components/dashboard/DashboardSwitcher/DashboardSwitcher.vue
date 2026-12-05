<script setup lang="ts">
import { computed } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import BaseAvatar from '../../base/BaseAvatar/BaseAvatar.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseMenuSheet from '../../base/BaseDropdownMenu/BaseMenuSheet.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import { useInNavbar, useRail } from '../DashboardGroup/scripts/useDashboard'
import type { BaseMenuItem } from '../../../types/base'
import type { DashboardSwitcherItem, DashboardSwitcherProps } from './scripts/DashboardSwitcher.types'

const props = withDefaults(defineProps<DashboardSwitcherProps>(), { collapsed: undefined })
const model = defineModel<string>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ select: [item: DashboardSwitcherItem] }>()

const labels = useLabels()
const portalTarget = usePortalTarget()
const rail = useRail()
const inBar = useInNavbar()
const beside = useDrawnSide('end' as const)
const folded = computed(() => props.collapsed ?? (!inBar && rail.value))
const placement = computed(() => (inBar ? 'bar' : folded.value ? 'rail' : 'sidebar'))

const valueOf = (item: DashboardSwitcherItem) => item.value ?? item.label
const current = computed(() => props.items.find((item) => valueOf(item) === model.value) ?? props.items.find((item) => item.active) ?? props.items[0])
const triggerName = computed(() => fillLabel(labels.value.dashboardSwitcher, { name: current.value?.label ?? '' }))
// Folded in a rail, the list opens beside it, as the nav's groups do; otherwise under the trigger.
const place = computed(() =>
  placement.value === 'rail'
    ? { side: beside.value, align: 'start' as const, sideOffset: 18 }
    : { side: 'bottom' as const, align: 'start' as const, sideOffset: 8 },
)
const logoText = (item: DashboardSwitcherItem) => item.avatar?.text ?? item.label.charAt(0)
const listName = computed(() => props.label ?? labels.value.dashboardSwitcherList)

// On a phone, the same list in a sheet: each a radio with its logo and line, then the actions.
const narrow = useNarrowScreen()
const [DefineTrigger, ReuseTrigger] = createReusableTemplate()
const sheetItems = computed<BaseMenuItem[][]>(() => [
  props.items.map((item) => ({
    label: item.label,
    description: item.description,
    avatar: {
      ...item.avatar,
      text: logoText(item),
      ui: { ...item.avatar?.ui, root: ['dashboard-switcher-item-logo', item.avatar?.ui?.root].join(' ') },
    },
    type: 'radio',
    checked: item === current.value,
    disabled: item.disabled,
    onSelect: () => choose(valueOf(item)),
  })),
  props.actions ?? [],
])

function choose(value: unknown) {
  const item = props.items.find((entry) => valueOf(entry) === value)
  if (!item) return
  model.value = valueOf(item)
  emit('select', item)
}
</script>

<template>
  <DefineTrigger>
    <BaseTooltip :text="current?.label" :content="{ side: beside, sideOffset: 8 }" :disabled="placement !== 'rail' || open">
      <button
        type="button"
        data-slot="root"
        :class="['dashboard-switcher', ui?.root]"
        :data-placement="placement"
        :data-collapsed="folded || undefined"
        :aria-label="folded ? triggerName : undefined"
      >
        <BaseAvatar
          v-if="current"
          v-bind="current.avatar"
          :text="logoText(current)"
          size="xs"
          data-slot="logo"
          :class="['dashboard-switcher-logo', ui?.logo]"
        />
        <span v-if="!folded" data-slot="text" :class="['dashboard-switcher-text', ui?.text]">
          <span data-slot="name" :class="['dashboard-switcher-name', ui?.name]">{{ current?.label }}</span>
          <span
            v-if="placement === 'sidebar' && current?.description"
            data-slot="description"
            :class="['dashboard-switcher-description', ui?.description]"
            >{{ current.description }}</span
          >
        </span>
        <BaseIcon v-if="!folded" name="i-lucide-chevrons-up-down" data-slot="trailing" :class="['dashboard-switcher-trailing', ui?.trailing]" />
      </button>
    </BaseTooltip>
  </DefineTrigger>

  <BaseMenuSheet v-if="narrow" v-model:open="open" :items="sheetItems" :title="listName"><ReuseTrigger /></BaseMenuSheet>
  <DropdownMenuRoot v-else v-model:open="open">
    <DropdownMenuTrigger as-child><ReuseTrigger /></DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent
        v-bind="place"
        :collision-padding="8"
        data-slot="content"
        :class="['dashboard-switcher-menu', ui?.content]"
        :data-placement="placement"
      >
        <DropdownMenuGroup class="dashboard-switcher-group" :aria-label="listName">
          <DropdownMenuRadioGroup :model-value="current ? valueOf(current) : undefined" @update:model-value="choose">
            <DropdownMenuRadioItem
              v-for="item in items"
              :key="valueOf(item)"
              :value="valueOf(item)"
              :text-value="item.label"
              :disabled="item.disabled"
              data-slot="item"
              :class="['dashboard-switcher-item', ui?.item]"
            >
              <BaseAvatar v-bind="item.avatar" :text="logoText(item)" size="sm" class="dashboard-switcher-item-logo" />
              <span class="dashboard-switcher-item-text">
                <span class="dashboard-switcher-item-name">{{ item.label }}</span>
                <span v-if="item.description" class="dashboard-switcher-item-description">{{ item.description }}</span>
              </span>
              <DropdownMenuItemIndicator class="dashboard-switcher-item-check">
                <BaseIcon name="i-lucide-check" />
              </DropdownMenuItemIndicator>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <template v-if="actions?.length">
          <DropdownMenuSeparator class="dashboard-switcher-separator" />
          <DropdownMenuItem
            v-for="action in actions"
            :key="action.label"
            :text-value="action.label"
            :disabled="action.disabled"
            data-slot="action"
            :class="['dashboard-switcher-action', ui?.action]"
            @select="action.onSelect?.($event)"
          >
            <span class="dashboard-switcher-action-icon"><BaseIcon v-if="action.icon" :name="action.icon" /></span>
            {{ action.label }}
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style scoped src="./styles/DashboardSwitcher.css"></style>
<style src="./styles/DashboardSwitcher.menu.css"></style>
