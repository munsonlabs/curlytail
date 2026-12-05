<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import IconTile from '../IconTile/IconTile.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { searchIcons, stepInGrid, typedIcon } from './scripts/iconSearch'
import { isRightToLeft, keyAlongText } from '../../../utils/direction'
import type { IconItem, IconPickerUi } from './scripts/IconPicker.types'

const props = withDefaults(
  defineProps<{
    items: IconItem[]
    value?: string
    placeholder?: string
    typedName?: RegExp
    limit?: number
    loading?: boolean
    loadingLabel?: string
    note?: string
    autofocus?: boolean
    ui?: IconPickerUi
  }>(),
  {
    value: '',
    limit: 60,
    autofocus: true,
  },
)
const emit = defineEmits<{
  pick: [name: string]
}>()
const labels = useLabels()

const COLUMNS = 5
const query = ref('')
const found = computed(() => searchIcons(props.items, query.value, props.limit))
const typed = computed(() => typedIcon(query.value, props.typedName, found.value))
const search = useTemplateRef<HTMLInputElement>('search')
const grid = useTemplateRef<HTMLElement>('grid')

function pickFirst() {
  const name = typed.value ?? found.value[0]?.name
  if (name) emit('pick', name)
}
function focusTile(index: number) {
  const tiles = grid.value?.querySelectorAll('button') ?? []
  const target = index < 0 ? search.value : tiles[index]
  target?.focus()
}
function onSearchKey(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    pickFirst()
  } else if (event.key === 'ArrowDown' && found.value.length) {
    event.preventDefault()
    focusTile(0)
  }
}
function onTileKey(event: KeyboardEvent, index: number) {
  const next = stepInGrid(index, keyAlongText(event.key, isRightToLeft(event.currentTarget as Element)), found.value.length, COLUMNS)
  if (next === index) return
  event.preventDefault()
  focusTile(next)
}
onMounted(() => props.autofocus && nextTick(() => search.value?.focus({ preventScroll: true })))
</script>

<template>
  <div data-slot="list" :class="['icon-list', ui?.list]">
    <input
      ref="search"
      v-model="query"
      data-slot="search"
      :class="['icon-list-search', ui?.search]"
      type="search"
      :aria-label="labels.iconPickerSearch"
      :placeholder="placeholder ?? labels.iconPickerSearch"
      autocomplete="off"
      spellcheck="false"
      @keydown="onSearchKey"
    />
    <button v-if="typed" type="button" data-slot="typed" :class="['icon-list-typed', ui?.typed]" @click="emit('pick', typed)">
      {{ labels.iconPickerUse }} <code>{{ typed }}</code>
    </button>
    <p v-if="loading && !found.length" data-slot="note" :class="['icon-list-note', ui?.note]" role="status">
      {{ loadingLabel ?? labels.iconPickerLoading }}
    </p>
    <div v-else-if="found.length" ref="grid" data-slot="grid" :class="['icon-list-grid', ui?.grid]">
      <IconTile
        v-for="(icon, index) in found"
        :key="icon.name"
        :name="icon.name"
        :mark="icon.mark"
        :mark-label="icon.markLabel"
        :selected="icon.name === value"
        data-slot="item"
        :class="ui?.item"
        @click="emit('pick', icon.name)"
        @keydown="onTileKey($event, index)"
      >
        <template v-if="$slots.glyph" #glyph="{ icon }">
          <slot name="glyph" :icon="icon" />
        </template>
      </IconTile>
    </div>
    <p v-else-if="query.trim() && !typed" data-slot="note" :class="['icon-list-note', ui?.note]">
      {{ fillLabel(labels.iconPickerNoMatch, { query: query.trim() }) }}
    </p>
    <p v-if="note" data-slot="note" :class="['icon-list-note', ui?.note]">{{ note }}</p>
  </div>
</template>

<style scoped src="./styles/IconList.css"></style>
