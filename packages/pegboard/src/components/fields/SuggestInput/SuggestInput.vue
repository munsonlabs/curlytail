<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import type { SuggestInputProps } from './scripts/SuggestInput.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SuggestInputProps>(), {
  items: () => [],
})
const model = defineModel<string | number>({ default: '' })
const emit = defineEmits<{ change: [value: string] }>()

const draft = ref(String(model.value ?? ''))
watch(model, (value) => (draft.value = String(value ?? '')))
const field = ref<{ el?: HTMLInputElement | null; $el?: HTMLElement } | null>(null)
const input = computed(() => field.value?.el ?? undefined)
const open = ref(false)
const active = ref(-1)
const listId = useId()

// What's typed narrows them; nothing typed, or a suggestion exactly, shows them all.
const shown = computed(() => {
  const typed = draft.value.trim().toLowerCase()
  if (!typed || props.items.includes(draft.value)) return props.items
  return props.items.filter((item) => item.toLowerCase().includes(typed))
})
watch(shown, () => (active.value = -1))

let committed = draft.value
function commit(value = draft.value) {
  draft.value = value
  if (value === committed) return
  committed = value
  model.value = value
  emit('change', value)
}
// A value set from outside is what's settled; one typed here isn't, until Enter, a pick or leaving it.
let typed = false
watch(model, (value) => {
  if (typed) typed = false
  else committed = String(value ?? '')
})

function onInput(value: string | number | null | undefined) {
  draft.value = String(value ?? '')
  open.value = true
  typed = true
  model.value = draft.value
}
function pick(item: string) {
  commit(item)
  open.value = false
}
function onKeydown(event: KeyboardEvent) {
  const count = shown.value.length
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (!count) return
    event.preventDefault()
    open.value = true
    active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
    void nextTick(() => document.getElementById(`${listId}-${active.value}`)?.scrollIntoView({ block: 'nearest' }))
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (open.value && active.value >= 0) pick(shown.value[active.value])
    else {
      commit()
      open.value = false
    }
  } else if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    event.stopPropagation()
    open.value = false
  }
}
function onBlur() {
  open.value = false
  commit()
}

const width = ref(0)
watch(open, (isOpen) => isOpen && (width.value = field.value?.$el?.getBoundingClientRect().width ?? 0))
const contentClass = computed(() => ['suggest-input-content', props.ui?.content].filter(Boolean).join(' '))
</script>

<template>
  <BaseInput
    ref="field"
    v-bind="$attrs"
    :model-value="draft"
    role="combobox"
    :aria-expanded="open && shown.length > 0"
    :aria-controls="listId"
    :aria-activedescendant="active >= 0 ? `${listId}-${active}` : undefined"
    autocomplete="off"
    :ui="ui"
    @update:model-value="onInput"
    @focus="open = true"
    @click="open = true"
    @blur="onBlur"
    @keydown="onKeydown"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps"><slot :name="name" v-bind="slotProps ?? {}" /></template>
  </BaseInput>
  <BasePopover
    :open="open && shown.length > 0"
    :reference="input"
    :dismissible="false"
    :content="{
      side: 'bottom',
      align: 'start',
      sideOffset: 4,
      collisionPadding: 12,
      onOpenAutoFocus: (event: Event) => event.preventDefault(),
      onCloseAutoFocus: (event: Event) => event.preventDefault(),
    }"
    :ui="{ content: contentClass }"
  >
    <template #content>
      <ul :id="listId" role="listbox" data-slot="list" :class="['suggest-input-list', ui?.list]" :style="{ minWidth: `${Math.max(width, 160)}px` }">
        <li
          v-for="(item, index) in shown"
          :id="`${listId}-${index}`"
          :key="item"
          role="option"
          :aria-selected="index === active || item === draft"
          data-slot="item"
          :class="['suggest-input-item', ui?.item]"
          :data-highlighted="index === active || undefined"
          @mousedown.prevent="pick(item)"
          @mouseenter="active = index"
        >
          <span v-if="swatch" data-slot="itemSwatch" :class="['suggest-input-item-swatch', ui?.itemSwatch]" :style="{ background: swatch(item) }" />
          <span data-slot="itemLabel" :class="['suggest-input-item-label', ui?.itemLabel]">{{ item }}</span>
          <BaseIcon v-if="item === draft" name="i-lucide-check" data-slot="itemCheck" :class="['suggest-input-item-check', ui?.itemCheck]" />
        </li>
      </ul>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/SuggestInput.css"></style>
<style src="./styles/SuggestInput.content.css"></style>
