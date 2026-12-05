<script setup lang="ts">
import { computed } from 'vue'
import { ToolbarToggleGroup, ToolbarToggleItem } from 'reka-ui'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useTipPlacement } from './scripts/toolbarTips'
import type { EditorToolbarTogglesProps } from './scripts/EditorToolbarToggles.types'

const props = withDefaults(defineProps<EditorToolbarTogglesProps>(), { type: 'single' })
const value = defineModel<string | string[]>()
const tipPlacement = useTipPlacement()

const pressedValue = computed({
  get: () => value.value,
  set: (next) => {
    if (props.type === 'single' && !next) return
    value.value = next
  },
})
const pressed = (item: string) => (Array.isArray(value.value) ? value.value.includes(item) : value.value === item)
</script>

<template>
  <ToolbarToggleGroup v-model="pressedValue" :type="props.type" :aria-label="label" class="editor-toolbar-toggles">
    <BaseTooltip
      v-for="item in items"
      :key="item.value"
      :text="item.tip ?? (showLabels ? undefined : item.label)"
      :kbds="item.kbds"
      :content="tipPlacement"
    >
      <ToolbarToggleItem as-child :value="item.value" :disabled="item.disabled">
        <BaseButton
          :icon="item.icon"
          :label="showLabels ? item.label : undefined"
          :aria-label="showLabels ? undefined : item.label"
          :disabled="item.disabled"
          color="neutral"
          :variant="pressed(item.value) ? 'solid' : 'ghost'"
        />
      </ToolbarToggleItem>
    </BaseTooltip>
  </ToolbarToggleGroup>
</template>

<style scoped src="./styles/EditorToolbarToggles.css"></style>
