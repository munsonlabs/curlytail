<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { findFont, fontFamily, searchFonts } from './scripts/fonts'
import type { FontItem, FontPickerUi } from './scripts/FontPicker.types'

const props = withDefaults(
  defineProps<{
    items: FontItem[]
    value?: string
    label?: string
    autofocus?: boolean
    ui?: FontPickerUi
  }>(),
  {
    value: '',
    autofocus: true,
  },
)
const emit = defineEmits<{
  pick: [item: FontItem]
}>()
const labels = useLabels()

const query = ref('')
const found = computed(() => searchFonts(props.items, query.value))
const active = ref(Math.max(0, found.value.indexOf(findFont(props.items, props.value)!)))
watch(query, () => (active.value = 0))

const id = useId()
const itemId = (index: number) => `${id}-item-${index}`
const search = ref<HTMLInputElement | null>(null)
const list = ref<HTMLElement | null>(null)
const isPicked = (item: FontItem) => item.stack === props.value

function showActive() {
  nextTick(() => list.value?.querySelector(`#${CSS.escape(itemId(active.value))}`)?.scrollIntoView?.({ block: 'nearest' }))
}
function onKey(event: KeyboardEvent) {
  const last = found.value.length - 1
  const step = ({ ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[event.key]
  if (step) {
    event.preventDefault()
    active.value = Math.min(last, Math.max(0, active.value + step))
    showActive()
  } else if (event.key === 'Enter' && found.value[active.value]) {
    event.preventDefault()
    emit('pick', found.value[active.value])
  }
}
onMounted(() => {
  showActive()
  if (props.autofocus) search.value?.focus({ preventScroll: true })
})
</script>

<template>
  <div data-slot="list" :class="['font-list', ui?.list]">
    <input
      ref="search"
      v-model="query"
      data-slot="search"
      :class="['font-list-search', ui?.search]"
      type="search"
      role="combobox"
      :aria-label="labels.fontPickerSearch"
      aria-expanded="true"
      aria-autocomplete="list"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="found.length ? itemId(active) : undefined"
      :placeholder="labels.fontPickerSearch"
      autocomplete="off"
      spellcheck="false"
      @keydown="onKey"
    />
    <ul
      v-if="found.length"
      :id="`${id}-list`"
      ref="list"
      data-slot="items"
      :class="['font-list-items', ui?.items]"
      role="listbox"
      :aria-label="label ?? labels.fontPickerList"
    >
      <li
        v-for="(item, index) in found"
        :id="itemId(index)"
        :key="item.stack"
        role="option"
        data-slot="item"
        :class="['font-list-item', ui?.item]"
        :data-highlighted="index === active || undefined"
        :aria-selected="isPicked(item)"
        :style="{ fontFamily: fontFamily(item.stack) }"
        @pointermove="active = index"
        @click="emit('pick', item)"
      >
        <span data-slot="itemLabel" :class="['font-list-item-label', ui?.itemLabel]">{{ item.name }}</span>
        <BaseIcon v-if="isPicked(item)" name="i-lucide-check" data-slot="itemCheck" :class="['font-list-item-check', ui?.itemCheck]" />
      </li>
    </ul>
    <p v-else data-slot="empty" :class="['font-list-empty', ui?.empty]">{{ fillLabel(labels.fontPickerNoMatch, { query: query.trim() }) }}</p>
  </div>
</template>

<style scoped src="./styles/FontList.css"></style>
