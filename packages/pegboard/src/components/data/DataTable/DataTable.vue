<script setup lang="ts" generic="Row">
import { computed, useId, useTemplateRef } from 'vue'
import { useScroll } from '@vueuse/core'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseCheckbox from '../../base/BaseCheckbox/BaseCheckbox.vue'
import BaseEmpty from '../../base/BaseEmpty/BaseEmpty.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useInCard } from '../Card/scripts/cardVariant'
import { nextSort, sortRows } from './scripts/sortRows'
import type { DataTableColumn, DataTableKey, DataTableProps, DataTableSort } from './scripts/DataTable.types'

const props = withDefaults(defineProps<DataTableProps<Row>>(), { rowKey: 'id', loadingRows: 5, size: 'md' })
const emit = defineEmits<{ select: [row: Row] }>()
const sort = defineModel<DataTableSort | undefined>('sort')
const selected = defineModel<DataTableKey[]>('selected', { default: () => [] })
const expanded = defineModel<DataTableKey[]>('expanded', { default: () => [] })
defineSlots<{
  [cell: `cell-${string}`]: (props: { row: Row; value: unknown; index: number }) => unknown
  [head: `head-${string}`]: (props: { column: DataTableColumn }) => unknown
  expanded?: (props: { row: Row; index: number }) => unknown
  empty?: () => unknown
}>()
const labels = useLabels()
const inCard = useInCard()
const variant = computed(() => props.variant ?? (inCard ? 'none' : 'outline'))
const id = useId()
const root = useTemplateRef('root')
const { x: scrolledAcross } = useScroll(root)

const valueOf = (row: Row, key: string) => (row as Record<string, unknown>)[key]
const keyOf = (row: Row) => (typeof props.rowKey === 'function' ? props.rowKey(row) : (valueOf(row, props.rowKey) as DataTableKey))
const labelOf = (row: Row) => props.rowLabel?.(row) ?? String(keyOf(row))
const shown = (value: unknown) => (value === undefined || value === null ? '' : String(value))

const rows = computed(() => (props.manualSort ? props.items : sortRows(props.items, sort.value)))
const columnCount = computed(() => props.columns.length + Number(props.selectable) + Number(props.expandable))
const controlCount = computed(() => Number(props.selectable) + Number(props.expandable))
const stickyAt = (column: DataTableColumn) => column.sticky && column === props.columns[0]

function sortBy(column: DataTableColumn) {
  sort.value = nextSort(sort.value, column.key)
}
const sortOf = (column: DataTableColumn) => (sort.value?.key === column.key ? sort.value.direction : undefined)
const SORT_ICONS = { ascending: 'i-lucide-arrow-up', descending: 'i-lucide-arrow-down', none: 'i-lucide-chevrons-up-down' }

const selectedKeys = computed(() => new Set(selected.value))
const isSelected = (row: Row) => selectedKeys.value.has(keyOf(row))
const everyRowTicked = computed<boolean | 'indeterminate'>(() => {
  const ticked = props.items.filter(isSelected).length
  if (!ticked) return false
  return ticked === props.items.length ? true : 'indeterminate'
})

function tickEveryRow(ticked: boolean | 'indeterminate') {
  const keys = props.items.map(keyOf)
  selected.value = ticked === true ? [...new Set([...selected.value, ...keys])] : selected.value.filter((key) => !keys.includes(key))
}

let shiftHeld = false
let lastTicked: number | undefined
function tickRow(index: number, ticked: boolean | 'indeterminate') {
  const from = shiftHeld && lastTicked !== undefined ? Math.min(lastTicked, index) : index
  const to = shiftHeld && lastTicked !== undefined ? Math.max(lastTicked, index) : index
  const keys = rows.value.slice(from, to + 1).map(keyOf)
  const others = selected.value.filter((key) => !keys.includes(key))
  selected.value = ticked === true ? [...others, ...keys] : others
  lastTicked = index
  shiftHeld = false
}

const isExpanded = (row: Row) => expanded.value.includes(keyOf(row))
function toggleExpanded(row: Row) {
  const key = keyOf(row)
  expanded.value = isExpanded(row) ? expanded.value.filter((open) => open !== key) : [...expanded.value, key]
}

function clickRow(row: Row, event: MouseEvent) {
  if (!props.clickable) return
  if ((event.target as Element).closest('button, a, input, label')) return
  emit('select', row)
}
function pressRow(row: Row, event: KeyboardEvent) {
  if (!props.clickable || event.target !== event.currentTarget) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  emit('select', row)
}
</script>

<template>
  <div
    ref="root"
    data-slot="root"
    :class="['data-table', ui?.root]"
    :data-scrolled="scrolledAcross > 0 || undefined"
    :data-size="size"
    :data-variant="variant"
    :data-clickable="clickable || undefined"
    :style="{ '--data-table-controls': controlCount }"
  >
    <table data-slot="table" :class="['data-table-table', ui?.table]" :aria-busy="loading || undefined">
      <caption v-if="caption" data-slot="caption" :class="['data-table-caption', ui?.caption]">
        {{
          caption
        }}
      </caption>
      <thead data-slot="head" :class="['data-table-head', ui?.head]">
        <tr>
          <th v-if="selectable" scope="col" data-slot="headCell" :class="['data-table-head-cell', 'data-table-control', ui?.headCell]">
            <BaseCheckbox
              :model-value="everyRowTicked"
              :disabled="loading || !items.length"
              :aria-label="labels.dataTableSelectAll"
              size="sm"
              @update:model-value="tickEveryRow"
            />
          </th>
          <td
            v-if="expandable"
            data-slot="headCell"
            :class="['data-table-head-cell', 'data-table-control', ui?.headCell]"
            :data-after-select="selectable || undefined"
          />
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            data-slot="headCell"
            :class="['data-table-head-cell', ui?.headCell]"
            :style="column.width ? { width: column.width, minWidth: column.width } : undefined"
            :data-align="column.align"
            :data-sticky="stickyAt(column) || undefined"
            :aria-sort="column.sortable ? (sortOf(column) ?? 'none') : undefined"
          >
            <button
              v-if="column.sortable"
              type="button"
              data-slot="sortButton"
              :class="['data-table-sort', ui?.sortButton]"
              :data-sorted="sortOf(column)"
              @click="sortBy(column)"
            >
              <slot :name="`head-${column.key}`" :column="column">{{ column.label }}</slot>
              <BaseIcon :name="SORT_ICONS[sortOf(column) ?? 'none']" class="data-table-sort-icon" />
            </button>
            <slot v-else :name="`head-${column.key}`" :column="column">{{ column.label }}</slot>
          </th>
        </tr>
      </thead>

      <tbody v-if="loading" data-slot="body" :class="['data-table-body', ui?.body]">
        <tr v-for="row in loadingRows" :key="row" data-slot="row" :class="['data-table-row', ui?.row]">
          <td v-for="cell in columnCount" :key="cell" data-slot="cell" :class="['data-table-cell', ui?.cell]">
            <BaseSkeleton class="data-table-skeleton" />
          </td>
        </tr>
      </tbody>
      <tbody v-else-if="!rows.length" data-slot="body" :class="['data-table-body', ui?.body]">
        <tr>
          <td :colspan="columnCount" data-slot="empty" :class="['data-table-empty', ui?.empty]">
            <slot name="empty"><BaseEmpty icon="i-lucide-inbox" :description="empty ?? labels.dataTableEmpty" variant="none" size="sm" /></slot>
          </td>
        </tr>
      </tbody>
      <tbody v-else data-slot="body" :class="['data-table-body', ui?.body]">
        <template v-for="(row, index) in rows" :key="keyOf(row)">
          <tr
            data-slot="row"
            :class="['data-table-row', ui?.row]"
            :data-selected="(selectable && isSelected(row)) || undefined"
            :data-expanded="(expandable && isExpanded(row)) || undefined"
            :tabindex="clickable ? 0 : undefined"
            @click="clickRow(row, $event)"
            @keydown="pressRow(row, $event)"
          >
            <td v-if="selectable" data-slot="cell" :class="['data-table-cell', 'data-table-control', ui?.cell]">
              <BaseCheckbox
                :model-value="isSelected(row)"
                :aria-label="fillLabel(labels.dataTableSelectRow, { row: labelOf(row) })"
                size="sm"
                @click.capture="shiftHeld = $event.shiftKey"
                @update:model-value="tickRow(index, $event)"
              />
            </td>
            <td
              v-if="expandable"
              data-slot="cell"
              :class="['data-table-cell', 'data-table-control', ui?.cell]"
              :data-after-select="selectable || undefined"
            >
              <BaseButton
                :icon="isExpanded(row) ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                :ui="{ leadingIcon: 'editor-directional' }"
                color="neutral"
                variant="ghost"
                size="xs"
                :aria-label="fillLabel(isExpanded(row) ? labels.dataTableCollapseRow : labels.dataTableExpandRow, { row: labelOf(row) })"
                :aria-expanded="isExpanded(row)"
                :aria-controls="isExpanded(row) ? `${id}-expanded-${index}` : undefined"
                @click="toggleExpanded(row)"
              />
            </td>
            <td
              v-for="column in columns"
              :key="column.key"
              data-slot="cell"
              :class="['data-table-cell', ui?.cell]"
              :data-align="column.align"
              :data-sticky="stickyAt(column) || undefined"
            >
              <slot :name="`cell-${column.key}`" :row="row" :value="valueOf(row, column.key)" :index="index">{{
                shown(valueOf(row, column.key))
              }}</slot>
            </td>
          </tr>
          <tr
            v-if="expandable && isExpanded(row)"
            :id="`${id}-expanded-${index}`"
            data-slot="expandedRow"
            :class="['data-table-expanded-row', ui?.expandedRow]"
          >
            <td :colspan="columnCount" class="data-table-expanded-cell"><slot name="expanded" :row="row" :index="index" /></td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style scoped src="./styles/DataTable.css"></style>
