<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import IconList from './IconList.vue'
import { iconItems } from './scripts/iconSearch'
import type { IconPickerProps } from './scripts/IconPicker.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<IconPickerProps>(), {
  placeholder: '',
  limit: 60,
})
const model = defineModel<string>({ default: '' })
const open = defineModel<boolean>('open', { default: false })
const labels = useLabels()

const items = computed(() => iconItems(props.icons))
const shown = computed(() => model.value || props.placeholder)
const name = computed(() => props.label ?? labels.value.iconPicker)
const narrow = useNarrowScreen()
const listProps = computed(() => ({
  items: items.value,
  value: model.value,
  placeholder: props.searchPlaceholder,
  typedName: props.typedName,
  limit: props.limit,
  loading: props.loading,
  loadingLabel: props.loadingLabel,
  note: props.note,
  ui: props.ui,
}))

function pick(icon: string) {
  open.value = false
  if (icon !== model.value) model.value = icon
}
</script>

<template>
  <template v-if="narrow">
    <button
      v-bind="$attrs"
      type="button"
      data-slot="root"
      :class="['icon-picker', ui?.root]"
      :data-empty="!model || undefined"
      :aria-label="`${name}: ${shown || labels.iconPickerNone}`"
      aria-haspopup="dialog"
      @click="open = true"
    >
      <span v-if="shown" data-slot="glyph" :class="['icon-picker-glyph', ui?.glyph]">
        <slot name="glyph" :icon="shown"><BaseIcon :name="shown" /></slot>
      </span>
      <span data-slot="name" :class="['icon-picker-name', ui?.name]">{{ shown }}</span>
      <BaseIcon name="i-lucide-chevron-down" data-slot="trailingIcon" :class="['icon-picker-trailing-icon', ui?.trailingIcon]" />
    </button>
    <EditorSheet v-model:open="open" :title="name">
      <template #body>
        <IconList v-bind="listProps" :autofocus="false" @pick="pick">
          <template v-if="$slots.glyph" #glyph="{ icon }"><slot name="glyph" :icon="icon" /></template>
        </IconList>
      </template>
    </EditorSheet>
  </template>
  <BasePopover v-else v-model:open="open" :content="{ align: 'start', side: 'bottom', sideOffset: 4 }">
    <button
      v-bind="$attrs"
      type="button"
      data-slot="root"
      :class="['icon-picker', ui?.root]"
      :data-empty="!model || undefined"
      :aria-label="`${name}: ${shown || labels.iconPickerNone}`"
      aria-haspopup="dialog"
    >
      <span v-if="shown" data-slot="glyph" :class="['icon-picker-glyph', ui?.glyph]">
        <slot name="glyph" :icon="shown"><BaseIcon :name="shown" /></slot>
      </span>
      <span data-slot="name" :class="['icon-picker-name', ui?.name]">{{ shown }}</span>
      <BaseIcon name="i-lucide-chevron-down" data-slot="trailingIcon" :class="['icon-picker-trailing-icon', ui?.trailingIcon]" />
    </button>
    <template #content>
      <div data-slot="content" :class="['icon-picker-content', ui?.content]">
        <IconList v-bind="listProps" @pick="pick">
          <template v-if="$slots.glyph" #glyph="{ icon }"><slot name="glyph" :icon="icon" /></template>
        </IconList>
      </div>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/IconPicker.css"></style>
<style src="./styles/IconPicker.glyph.css"></style>
