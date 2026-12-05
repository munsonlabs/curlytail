<script setup lang="ts" generic="Node">
import { computed, ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { isRightToLeft, keyAlongText } from '../../../../utils/direction'
import { rowAfterKey } from '../../../../utils/rowAfterKey'
import { crumbsThatFit, foldPath, pathTo } from './scripts/selectionPath'
import { PLAIN_NODES } from '../../scripts/treeRows'
import BaseDropdownMenu from '../../../../components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { TreeAccessors, TreeId } from '../../../../types/tree'
import type { Crumb, SelectionPathProps } from './scripts/SelectionPath.types'

const props = withDefaults(defineProps<SelectionPathProps<Node>>(), {
  nodes: () => [],
  idOf: PLAIN_NODES.idOf,
  labelOf: PLAIN_NODES.labelOf,
  iconOf: PLAIN_NODES.iconOf,
  childrenOf: PLAIN_NODES.childrenOf,
})
const labels = useLabels()
const selected = defineModel<TreeId>()

const crumbs = computed(() => {
  if (props.path) return props.path
  const accessors: TreeAccessors<Node> = { idOf: props.idOf, labelOf: props.labelOf, iconOf: props.iconOf, childrenOf: props.childrenOf }
  return pathTo(props.nodes, selected.value, accessors)
})

const root = ref<HTMLElement>()
const width = ref(Infinity)
useResizeObserver(root, ([entry]) => (width.value = entry.contentRect.width || Infinity))

const folded = computed(() => foldPath(crumbs.value, props.max ?? crumbsThatFit(crumbs.value, width.value)))
type Stop = { key: TreeId; crumb: Crumb; more?: undefined } | { key: 'more'; more: Crumb[] }
/** What's drawn, in order: each crumb shown, and the menu of those hidden (`more`) in their place. */
const stops = computed(() => {
  const { start, hidden, end } = folded.value
  const shown = (crumb: Crumb): Stop => ({ key: crumb.id, crumb })
  const more: Stop[] = hidden.length ? [{ key: 'more', more: hidden }] : []
  return [...start.map(shown), ...more, ...end.map(shown)]
})
const menuOf = (hidden: Crumb[]) => [hidden.map((crumb) => ({ label: crumb.label, icon: crumb.icon, onSelect: () => pick(crumb) }))]
const isSelected = (crumb: Crumb) => crumb.id === crumbs.value.at(-1)?.id
const moreLabel = (hidden: Crumb[]) =>
  fillLabel(labels.value.selectionPathMore, { count: String(hidden.length), names: hidden.map((crumb) => crumb.label).join(', ') })

// The stop Tab lands on: the selected node's, till another is focused.
const focused = ref(-1)
const tabStop = computed(() => (focused.value < 0 || focused.value >= stops.value.length ? stops.value.length - 1 : focused.value))
const stopElements = () => [...(root.value?.querySelectorAll<HTMLElement>('.selection-path-crumb') ?? [])]

function moveFocus(event: KeyboardEvent, index: number) {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') return
  const next = rowAfterKey(keyAlongText(event.key, isRightToLeft(root.value)), index, stops.value.length)
  if (next === undefined) return
  event.preventDefault()
  focused.value = next
  stopElements()[next]?.focus()
}

function pick(crumb: Crumb) {
  selected.value = crumb.id
  focused.value = -1
}
</script>

<template>
  <nav ref="root" data-slot="root" class="selection-path" :aria-label="label ?? labels.selectionPathLabel">
    <ol data-slot="list" :class="['selection-path-list', ui?.list]">
      <li v-for="(stop, index) in stops" :key="stop.key" data-slot="item" :class="['selection-path-item', ui?.item]">
        <BaseDropdownMenu v-if="stop.more" :items="menuOf(stop.more)">
          <button
            type="button"
            data-slot="crumb"
            :class="['selection-path-crumb', ui?.crumb]"
            :tabindex="index === tabStop ? 0 : -1"
            :aria-label="moreLabel(stop.more)"
            @keydown="moveFocus($event, index)"
            @focus="focused = index"
          >
            <BaseIcon name="i-lucide-ellipsis" data-slot="icon" :class="['selection-path-icon', ui?.icon]" />
          </button>
        </BaseDropdownMenu>
        <button
          v-else
          type="button"
          data-slot="crumb"
          :class="['selection-path-crumb', ui?.crumb]"
          :data-selected="isSelected(stop.crumb) || undefined"
          :tabindex="index === tabStop ? 0 : -1"
          :aria-current="isSelected(stop.crumb) ? 'location' : undefined"
          :title="stop.crumb.label"
          @click="pick(stop.crumb)"
          @keydown="moveFocus($event, index)"
          @focus="focused = index"
        >
          <BaseIcon v-if="stop.crumb.icon" :name="stop.crumb.icon" data-slot="icon" :class="['selection-path-icon', ui?.icon]" />
          <span data-slot="label" :class="['selection-path-label', ui?.label]">{{ stop.crumb.label }}</span>
        </button>
        <BaseIcon
          v-if="index < stops.length - 1"
          name="i-lucide-chevron-right"
          data-slot="chevron"
          :class="['selection-path-chevron', 'editor-directional', ui?.chevron]"
          aria-hidden="true"
        />
      </li>
    </ol>
  </nav>
</template>

<style scoped src="./styles/SelectionPath.css"></style>
