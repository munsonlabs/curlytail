<script setup lang="ts">
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import type { BaseBreadcrumbItem, BaseBreadcrumbProps } from './scripts/BaseBreadcrumb.types'

withDefaults(defineProps<BaseBreadcrumbProps>(), { separator: 'i-lucide-chevron-right' })
const emit = defineEmits<{ select: [item: BaseBreadcrumbItem, event: MouseEvent] }>()
defineSlots<{ separator?: () => unknown }>()

const labels = useLabels()

function select(item: BaseBreadcrumbItem, event: MouseEvent) {
  item.onSelect?.(event)
  emit('select', item, event)
}
</script>

<template>
  <nav :aria-label="label ?? labels.breadcrumb" data-slot="root" :class="['base-breadcrumb', ui?.root]">
    <ol data-slot="list" :class="['base-breadcrumb-list', ui?.list]">
      <li v-for="(item, index) in items" :key="index" data-slot="item" :class="['base-breadcrumb-item', ui?.item]">
        <span v-if="index === items.length - 1" aria-current="page" data-slot="current" :class="['base-breadcrumb-current', ui?.current]">
          <BaseIcon v-if="item.icon" :name="item.icon" class="base-breadcrumb-icon" />
          {{ item.label }}
        </span>
        <BaseButton
          v-else
          :label="item.label"
          :icon="item.icon"
          :to="item.to"
          :href="item.href"
          color="neutral"
          variant="ghost"
          size="xs"
          data-slot="link"
          :class="['base-breadcrumb-link', ui?.link]"
          @click="select(item, $event)"
        />
        <span v-if="index < items.length - 1" aria-hidden="true" data-slot="separator" :class="['base-breadcrumb-separator', ui?.separator]">
          <slot name="separator"><BaseIcon :name="separator" class="editor-directional" /></slot>
        </span>
      </li>
    </ol>
  </nav>
</template>

<style scoped src="./styles/BaseBreadcrumb.css"></style>
