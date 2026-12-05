<script setup lang="ts">
import { computed, type FunctionalComponent } from 'vue'
import { VisuallyHidden } from 'reka-ui'
import BaseAvatar from '../../base/BaseAvatar/BaseAvatar.vue'
import { initials } from '../../base/BaseAvatar/scripts/initials'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useInNavbar, useRail } from '../DashboardGroup/scripts/useDashboard'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import type { UserItemProps } from './scripts/UserItem.types'

const props = withDefaults(defineProps<UserItemProps>(), { size: 'md', collapsed: undefined })
defineSlots<{ avatar?: () => unknown; name?: () => unknown; description?: () => unknown; trailing?: () => unknown }>()

const rail = useRail()
const inBar = useInNavbar()
const folded = computed(() => props.collapsed ?? (inBar || rail.value))
const PassThrough: FunctionalComponent = (_, { slots }) => slots.default?.()
const menu = computed(() => (props.items ? BaseDropdownMenu : PassThrough))
const beside = useDrawnSide('end' as const)
const side = computed(() => (inBar ? 'bottom' : folded.value ? beside.value : 'top'))
const menuPlace = computed(() => ({ side: side.value, align: inBar ? ('end' as const) : ('start' as const) }))
// In a bar, the size of the bar's buttons.
const avatarSize = computed(() => (inBar ? 'xs' : ({ sm: 'xs', md: 'sm', lg: 'md' } as const)[props.size]))
</script>

<template>
  <component :is="menu" :items="items" :title="name" :content="menuPlace">
    <BaseTooltip :text="name" :content="{ side }" :disabled="!folded">
      <component
        :is="items ? 'button' : 'div'"
        :type="items ? 'button' : undefined"
        data-slot="root"
        :class="['user-item', ui?.root]"
        :data-size="size"
        :data-collapsed="folded || undefined"
        :data-in-bar="inBar || undefined"
        :data-interactive="items ? '' : undefined"
      >
        <slot name="avatar">
          <BaseAvatar
            v-bind="avatar"
            :text="avatar?.text ?? initials(name)"
            :size="avatarSize"
            data-slot="avatar"
            :class="['user-item-avatar', ui?.avatar]"
          />
        </slot>
        <VisuallyHidden v-if="folded">{{ name }}</VisuallyHidden>
        <span v-else data-slot="text" :class="['user-item-text', ui?.text]">
          <span data-slot="name" :class="['user-item-name', ui?.name]"
            ><slot name="name">{{ name }}</slot></span
          >
          <span v-if="description || $slots.description" data-slot="description" :class="['user-item-description', ui?.description]">
            <slot name="description">{{ description }}</slot>
          </span>
        </span>
        <span v-if="!folded && (items || $slots.trailing)" data-slot="trailing" :class="['user-item-trailing', ui?.trailing]">
          <slot name="trailing"><BaseIcon name="i-lucide-chevrons-up-down" /></slot>
        </span>
      </component>
    </BaseTooltip>
  </component>
</template>

<style scoped src="./styles/UserItem.css"></style>
