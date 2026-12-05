<script setup lang="ts">
import { computed, type Component } from 'vue'
import { NavigationMenuLink, VisuallyHidden } from 'reka-ui'
import BaseBadge from '../../base/BaseBadge/BaseBadge.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { useRouteLink } from '../../../composables/useRouteLink'
import type { DashboardNavItem } from '../../../types/dashboard'
import type { DashboardNavParts } from './scripts/DashboardNav.types'

const props = defineProps<{
  item: DashboardNavItem
  variant: 'row' | 'rail' | 'tab'
  as?: string | Component
  open?: boolean
  holdsCurrent?: boolean
  ui?: DashboardNavParts
}>()
const emit = defineEmits<{ select: [event: Event] }>()

const link = useRouteLink(
  () => props.item.to ?? props.item.href,
  () => props.item.target,
)
const goes = computed(() => props.item.to !== undefined || props.item.href !== undefined)
const tag = computed(() => (props.as && props.item.to !== undefined ? props.as : goes.value ? 'a' : 'button'))
const current = computed(() => props.item.active ?? link.active.value)
const shownLabel = computed(() => (props.variant === 'tab' ? (props.item.shortLabel ?? props.item.label) : props.item.label))
// Only what the tag takes, so a router's link component keeps the `href` it makes of `to`.
const linkAttributes = computed(() => {
  if (tag.value === 'button') return { type: 'button' }
  if (tag.value !== 'a') return { to: props.item.to, target: props.item.target }
  return { href: props.item.disabled ? undefined : link.href.value, target: props.item.target, rel: link.rel.value }
})
const hasBadge = computed(() => props.item.badge !== undefined && props.item.badge !== '')

function click(event: MouseEvent) {
  if (props.item.disabled) {
    event.preventDefault()
    return
  }
  if (tag.value === 'a') link.navigate(event)
  props.item.onSelect?.(event)
  emit('select', event)
}
</script>

<template>
  <NavigationMenuLink as-child :active="current">
    <component
      :is="tag"
      v-bind="linkAttributes"
      :aria-disabled="item.disabled || undefined"
      data-slot="link"
      :class="['dashboard-nav-link', ui?.link]"
      :data-variant="variant"
      :data-holds-current="holdsCurrent || undefined"
      :data-disabled="item.disabled || undefined"
      @click="click"
    >
      <span v-if="item.icon" data-slot="linkIcon" :class="['dashboard-nav-link-icon', ui?.linkIcon]">
        <BaseIcon :name="item.icon" />
        <span v-if="hasBadge && variant !== 'row'" class="dashboard-nav-link-dot" aria-hidden="true" />
      </span>
      <VisuallyHidden v-if="variant === 'rail'"
        >{{ item.label }}<template v-if="hasBadge"> ({{ item.badge }})</template></VisuallyHidden
      >
      <template v-else>
        <span data-slot="linkLabel" :class="['dashboard-nav-link-label', ui?.linkLabel]">{{ shownLabel }}</span>
        <template v-if="variant === 'row'">
          <BaseBadge
            v-if="hasBadge"
            :label="String(item.badge)"
            color="neutral"
            variant="soft"
            size="sm"
            data-slot="linkBadge"
            :class="['dashboard-nav-link-badge', ui?.linkBadge]"
          />
          <BaseIcon
            v-if="item.children?.length"
            name="i-lucide-chevron-right"
            data-slot="linkChevron"
            :class="['dashboard-nav-link-chevron', 'editor-directional', ui?.linkChevron]"
            :data-open="open || undefined"
          />
        </template>
        <VisuallyHidden v-else-if="hasBadge">{{ ` (${item.badge})` }}</VisuallyHidden>
      </template>
    </component>
  </NavigationMenuLink>
</template>

<style scoped src="./styles/DashboardNavLink.css"></style>
