<script setup lang="ts" generic="Item extends InsertItem">
import { computed, ref } from 'vue'
import { vDrag } from '../../scripts/dnd'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import { insertKey, searchInsertGroups } from './scripts/insertItems'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import type { InsertItem, InsertPanelProps } from './scripts/InsertPanel.types'

const props = withDefaults(defineProps<InsertPanelProps<Item>>(), {
  searchable: true,
})
const emit = defineEmits<{
  insert: [item: Item]
}>()
const labels = useLabels()

const query = ref('')
const shown = computed(() => searchInsertGroups(props.groups, query.value))
const placeholder = computed(() => props.searchPlaceholder ?? labels.value.search)

function insertFirst() {
  const first = shown.value[0]?.items[0]
  if (first) emit('insert', first)
}
</script>

<template>
  <div data-slot="root" :class="['insert-panel', ui?.root]">
    <p v-if="unavailable" data-slot="unavailable" :class="['insert-panel-unavailable', ui?.unavailable]">{{ unavailable }}</p>
    <template v-else>
      <input
        v-if="searchable"
        v-model="query"
        data-slot="search"
        :class="['insert-panel-search', ui?.search]"
        type="search"
        :aria-label="placeholder"
        :placeholder="placeholder"
        autocomplete="off"
        spellcheck="false"
        @keydown.enter.prevent="insertFirst"
      />
      <p v-if="note" data-slot="note" :class="['insert-panel-note', ui?.note]">{{ note }}</p>
      <section v-for="group in shown" :key="group.label" data-slot="group" :class="['insert-panel-group', ui?.group]">
        <h3 data-slot="groupLabel" :class="['insert-panel-group-label', 'editor-label', ui?.groupLabel]">{{ group.label }}</h3>
        <p v-if="group.hint" data-slot="groupHint" :class="['insert-panel-group-hint', ui?.groupHint]">{{ group.hint }}</p>
        <div data-slot="items" :class="['insert-panel-items', ui?.items]">
          <button
            v-for="item in group.items"
            :key="insertKey(item)"
            v-drag="item.drag ? { item: item.drag } : undefined"
            type="button"
            data-slot="item"
            :class="['insert-panel-item', ui?.item]"
            :title="item.description ?? item.label"
            @click="emit('insert', item)"
          >
            <slot name="icon" :item="item">
              <BaseIcon v-if="item.icon" :name="item.icon" data-slot="itemIcon" :class="['insert-panel-item-icon', ui?.itemIcon]" />
            </slot>
            <span data-slot="itemLabel" :class="['insert-panel-item-label', ui?.itemLabel]">{{ item.label }}</span>
          </button>
        </div>
      </section>
      <p v-if="!shown.length" data-slot="empty" :class="['insert-panel-empty', ui?.empty]">
        {{ query.trim() ? fillLabel(labels.insertPanelNoMatch, { query: query.trim() }) : labels.insertPanelEmpty }}
      </p>
    </template>
  </div>
</template>

<style scoped src="./styles/InsertPanel.css"></style>
