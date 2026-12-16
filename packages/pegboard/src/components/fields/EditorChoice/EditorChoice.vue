<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { choiceItems } from './scripts/choiceItems'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ChoiceItem, ChoiceValue, EditorChoiceProps } from './scripts/EditorChoice.types'

const props = withDefaults(defineProps<EditorChoiceProps>(), {
  as: 'buttons',
  text: '',
})
const value = defineModel<ChoiceValue>({ required: true })
const labels = useLabels()

const at = computed(() =>
  Math.max(
    0,
    props.items.findIndex((item) => item.value === value.value),
  ),
)
const chosen = computed(() => props.items[at.value])
const next = computed(() => props.items[(at.value + 1) % props.items.length])
const tipOf = (item: ChoiceItem) => item.tip ?? item.label
const menuItems = computed(() => choiceItems(props.items, value.value, (picked: ChoiceValue) => (value.value = picked)))
</script>

<template>
  <template v-if="as === 'cycle'">
    <BaseTooltip :text="fillLabel(labels.choiceCycle, { current: tipOf(chosen), next: next.label.toLowerCase() })">
      <BaseButton
        :icon="chosen.icon"
        size="md"
        color="neutral"
        variant="ghost"
        :class="{ 'editor-choice-turned': chosen.turned }"
        :aria-label="`${label}: ${chosen.label}`"
        @click="value = next.value"
      />
    </BaseTooltip>
  </template>
  <BaseDropdownMenu v-else-if="as === 'menu'" :items="menuItems" :modal="false" :content="{ align: 'center' }">
    <BaseTooltip :text="label">
      <BaseButton
        :icon="chosen.icon"
        :label="text || undefined"
        trailing-icon="i-lucide-chevron-down"
        size="md"
        color="neutral"
        variant="ghost"
        :class="['editor-choice-menu', { 'editor-choice-turned': chosen.turned }]"
        :aria-label="`${label}: ${chosen.label}`"
      />
    </BaseTooltip>
  </BaseDropdownMenu>
  <template v-else>
    <BaseTooltip v-for="item in items" :key="item.value" :text="tipOf(item)">
      <BaseButton
        :icon="item.icon"
        size="md"
        color="neutral"
        :variant="value === item.value ? 'soft' : 'ghost'"
        :class="{ 'editor-choice-turned': item.turned }"
        :aria-label="`${label}: ${item.label}`"
        :aria-pressed="value === item.value"
        @click="value = item.value"
      />
    </BaseTooltip>
  </template>
</template>

<style scoped src="./styles/EditorChoice.css"></style>
