<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useShortcuts } from '../../../composables/useShortcuts'
import type { ToolToggleProps } from './scripts/ToolToggle.types'

const props = defineProps<ToolToggleProps>()
const value = defineModel<string>({ required: true })
useShortcuts(() => props.items.flatMap((tool) => (tool.key ? [{ keys: [tool.key], run: () => (value.value = tool.value) }] : [])))
</script>

<template>
  <BaseTooltip v-for="tool in items" :key="tool.value" :text="tool.hint ?? tool.label" :kbds="tool.key ? [tool.key] : undefined">
    <BaseButton
      :icon="tool.icon"
      size="md"
      color="neutral"
      :variant="value === tool.value ? 'solid' : 'ghost'"
      :aria-label="tool.label"
      :aria-pressed="value === tool.value"
      v-bind="tool.attrs"
      @click="value = tool.value"
    />
  </BaseTooltip>
</template>
