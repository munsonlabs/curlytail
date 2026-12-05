<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import FontList from './FontList.vue'
import { findFont, fontFamily, fontItems } from './scripts/fonts'
import type { FontItem, FontPickerProps } from './scripts/FontPicker.types'

const props = defineProps<FontPickerProps>()
const model = defineModel<string>({ default: '' })
const labels = useLabels()

const items = computed(() => fontItems(props.fonts))
const picked = computed(() => findFont(items.value, model.value))
const shownName = computed(() => picked.value?.name ?? model.value)
const name = computed(() => props.label ?? labels.value.fontPicker)
const shown = computed(() => shownName.value || (props.placeholder ?? labels.value.fontPickerPlaceholder))
const open = ref(false)
const narrow = useNarrowScreen()

function pick(item: FontItem) {
  model.value = item.stack
  open.value = false
}
</script>

<template>
  <template v-if="narrow">
    <button
      type="button"
      data-slot="root"
      :class="['font-picker', ui?.root]"
      :data-empty="!shownName || undefined"
      :aria-label="`${name}: ${shown}`"
      aria-haspopup="dialog"
      @click="open = true"
    >
      <span data-slot="name" :class="['font-picker-name', ui?.name]" :style="shownName && { fontFamily: fontFamily(model) }">{{ shown }}</span>
      <BaseIcon name="i-lucide-chevrons-up-down" data-slot="trailingIcon" :class="['font-picker-trailing-icon', ui?.trailingIcon]" />
    </button>
    <EditorSheet v-model:open="open" :title="name">
      <template #body>
        <FontList :items="items" :value="picked?.stack ?? model" :label="name" :autofocus="false" :ui="ui" @pick="pick" />
      </template>
    </EditorSheet>
  </template>
  <BasePopover v-else v-model:open="open" :content="{ side: 'bottom', align: 'start', sideOffset: 4 }">
    <button
      type="button"
      data-slot="root"
      :class="['font-picker', ui?.root]"
      :data-empty="!shownName || undefined"
      :aria-label="`${name}: ${shown}`"
      aria-haspopup="listbox"
    >
      <span data-slot="name" :class="['font-picker-name', ui?.name]" :style="shownName && { fontFamily: fontFamily(model) }">{{ shown }}</span>
      <BaseIcon name="i-lucide-chevrons-up-down" data-slot="trailingIcon" :class="['font-picker-trailing-icon', ui?.trailingIcon]" />
    </button>
    <template #content>
      <div data-slot="content" :class="['font-picker-content', ui?.content]">
        <FontList :items="items" :value="picked?.stack ?? model" :label="name" :ui="ui" @pick="pick" />
      </div>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/FontPicker.css"></style>
