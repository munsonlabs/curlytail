<script setup lang="ts">
import { ref } from 'vue'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import type { Directive } from 'vue'
import { useLabels } from '../../../../composables/useLabels'
import type { DropPosition } from '../../../../types/drag'
import type { TreeRow } from '../../../../types/tree'
import type { LayerTreeUi } from './scripts/LayerTree.types'

const props = defineProps<{
  row: TreeRow
  selected?: boolean
  focusable?: boolean
  landing?: DropPosition
  dimmed?: boolean
  renamable?: boolean
  ui?: LayerTreeUi
}>()
const emit = defineEmits<{
  select: []
  toggle: []
  rename: [label: string]
}>()

const labels = useLabels()
const element = ref<HTMLElement>()
const renaming = ref(false)
const draft = ref('')

function startRenaming() {
  if (!props.renamable) return
  draft.value = props.row.label
  renaming.value = true
}

function finishRenaming(keep: boolean) {
  if (!renaming.value) return
  renaming.value = false
  const label = draft.value.trim()
  if (keep && label && label !== props.row.label) emit('rename', label)
  element.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.target !== element.value || (event.key !== 'F2' && event.key !== 'Enter')) return
  event.preventDefault()
  startRenaming()
}

/** The field takes the focus, its words selected, as it appears. */
const vSelectAll: Directive<HTMLInputElement> = {
  mounted(input) {
    input.focus()
    input.select()
  },
}
</script>

<template>
  <li
    ref="element"
    role="treeitem"
    data-slot="row"
    :class="['layer-tree-row', ui?.row]"
    :data-selected="selected || undefined"
    :data-dimmed="dimmed || undefined"
    :data-landing="landing"
    :data-tree-id="row.id"
    :data-renaming="renaming || undefined"
    :aria-level="row.depth + 1"
    :aria-expanded="row.childCount ? row.expanded : undefined"
    :aria-selected="selected"
    :tabindex="focusable ? 0 : -1"
    :style="{ '--layer-tree-row-inset': `calc(0.25rem + ${row.depth} * var(--layer-tree-indent, var(--layer-tree-step-indent)))` }"
    @click="emit('select')"
    @keydown="onKeydown"
  >
    <span v-if="landing === 'before' || landing === 'after'" class="layer-tree-row-line" />
    <button
      v-if="row.childCount"
      type="button"
      tabindex="-1"
      data-slot="toggle"
      :class="['layer-tree-row-toggle', ui?.toggle]"
      :aria-label="row.expanded ? labels.layerTreeCollapse : labels.layerTreeExpand"
      @click.stop="emit('toggle')"
    >
      <BaseIcon :name="row.expanded ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'" class="layer-tree-row-chevron editor-directional" />
    </button>
    <span v-else data-slot="toggle" :class="['layer-tree-row-toggle', ui?.toggle]" />
    <BaseIcon v-if="row.icon" :name="row.icon" data-slot="icon" :class="['layer-tree-row-icon', ui?.icon]" />
    <input
      v-if="renaming"
      v-model="draft"
      v-select-all
      data-slot="input"
      :class="['layer-tree-row-input', ui?.input]"
      :aria-label="labels.layerTreeName"
      @keydown.stop
      @keydown.enter.prevent="finishRenaming(true)"
      @keydown.esc.prevent="finishRenaming(false)"
      @blur="finishRenaming(true)"
      @click.stop
      @dblclick.stop
    />
    <span v-else data-slot="label" :class="['layer-tree-row-label', ui?.label]" @dblclick="startRenaming">
      <slot name="label">{{ row.label }}</slot>
    </span>
    <span data-slot="actions" :class="['layer-tree-row-actions', ui?.actions]" @click.stop>
      <slot name="actions" />
    </span>
  </li>
</template>

<style scoped src="./styles/LayerTreeRow.css"></style>
