<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import type { EditorSegmentedProps } from './scripts/EditorSegmented.types'

withDefaults(defineProps<EditorSegmentedProps>(), { size: 'sm' })
const value = defineModel<string>({ required: true })
</script>

<template>
  <div
    data-slot="root"
    :class="['editor-segmented', ui?.root]"
    :data-size="size"
    :data-fill="fill || undefined"
    :data-icons-only="iconsOnly || undefined"
    role="radiogroup"
    :aria-label="label"
  >
    <BaseTooltip v-for="item in items" :key="item.value" :text="iconsOnly ? item.label : undefined">
      <button
        type="button"
        role="radio"
        data-slot="item"
        :class="['editor-segmented-item', ui?.item]"
        :aria-checked="value === item.value"
        :aria-label="iconsOnly ? item.label : undefined"
        :disabled="disabled"
        @click="value = item.value"
      >
        <BaseIcon v-if="item.icon" :name="item.icon" data-slot="itemIcon" :class="['editor-segmented-item-icon', ui?.itemIcon]" />
        <template v-if="!iconsOnly">{{ item.label }}</template>
        <span v-if="item.dot" data-slot="itemDot" :class="['editor-segmented-item-dot', ui?.itemDot]" aria-hidden="true" />
      </button>
    </BaseTooltip>
  </div>
</template>

<style scoped src="./styles/EditorSegmented.css"></style>
