<script setup lang="ts">
import { PaginationEllipsis, PaginationList, PaginationListItem, PaginationNext, PaginationPrev, PaginationRoot } from 'reka-ui'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { PaginationProps } from './scripts/Pagination.types'

withDefaults(defineProps<PaginationProps>(), { pageSize: 10, siblings: 1, showEdges: true, variant: 'pages', size: 'sm' })
const page = defineModel<number>('page', { default: 1 })
const labels = useLabels()
</script>

<template>
  <PaginationRoot
    v-slot="{ pageCount }"
    v-model:page="page"
    :total="total"
    :items-per-page="pageSize"
    :sibling-count="siblings"
    :show-edges="showEdges"
    :disabled="disabled"
    :aria-label="label ?? labels.pagination"
    data-slot="root"
    :class="['pagination', ui?.root]"
    :data-variant="variant"
    :data-size="size"
  >
    <PaginationList v-slot="{ items }" data-slot="list" :class="['pagination-list', ui?.list]">
      <PaginationPrev as-child>
        <BaseButton
          icon="i-lucide-chevron-left"
          :ui="{ leadingIcon: 'editor-directional' }"
          :label="variant === 'compact' ? undefined : labels.paginationPrevious"
          :aria-label="labels.paginationPreviousPage"
          color="neutral"
          variant="ghost"
          :size="size"
          data-slot="previous"
          :class="['pagination-step', ui?.previous]"
        />
      </PaginationPrev>
      <template v-if="variant === 'pages'">
        <template v-for="(item, index) in items" :key="index">
          <PaginationListItem v-if="item.type === 'page'" :value="item.value" as-child>
            <BaseButton
              :label="String(item.value)"
              :aria-label="fillLabel(labels.paginationPage, { page: String(item.value) })"
              color="neutral"
              :variant="item.value === page ? 'outline' : 'ghost'"
              :size="size"
              data-slot="page"
              :class="['pagination-page', ui?.page]"
            />
          </PaginationListItem>
          <PaginationEllipsis v-else :index="index" data-slot="ellipsis" :class="['pagination-ellipsis', ui?.ellipsis]">
            <BaseIcon name="i-lucide-ellipsis" />
          </PaginationEllipsis>
        </template>
      </template>
      <span v-else data-slot="status" :class="['pagination-status', ui?.status]" aria-live="polite">
        {{ fillLabel(labels.paginationCompact, { page: String(page), pages: String(pageCount) }) }}
      </span>
      <PaginationNext as-child>
        <BaseButton
          :trailing-icon="variant === 'compact' ? undefined : 'i-lucide-chevron-right'"
          :icon="variant === 'compact' ? 'i-lucide-chevron-right' : undefined"
          :ui="{ leadingIcon: 'editor-directional', trailingIcon: 'editor-directional' }"
          :label="variant === 'compact' ? undefined : labels.paginationNext"
          :aria-label="labels.paginationNextPage"
          color="neutral"
          variant="ghost"
          :size="size"
          data-slot="next"
          :class="['pagination-step', ui?.next]"
        />
      </PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>

<style scoped src="./styles/Pagination.css"></style>
