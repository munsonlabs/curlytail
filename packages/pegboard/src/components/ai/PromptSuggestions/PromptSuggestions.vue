<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import { suggestionItems } from '../../../utils/prompt'
import type { PromptSuggestionsProps } from './scripts/PromptSuggestions.types'

const props = withDefaults(defineProps<PromptSuggestionsProps>(), {
  icon: 'i-lucide-sparkles',
  align: 'center',
})
const labels = useLabels()
const emit = defineEmits<{
  pick: [text: string]
}>()
const suggestions = computed(() => suggestionItems(props.items, props.icon))
</script>

<template>
  <div
    role="group"
    :aria-label="label ?? labels.promptSuggestionsLabel"
    data-slot="root"
    :class="['prompt-suggestions', ui?.root]"
    :data-align="align"
  >
    <button
      v-for="suggestion in suggestions"
      :key="suggestion.text"
      type="button"
      data-slot="item"
      :class="['prompt-suggestions-item', ui?.item]"
      @click="emit('pick', suggestion.text)"
    >
      <BaseIcon :name="suggestion.icon" data-slot="itemIcon" :class="['prompt-suggestions-item-icon', ui?.itemIcon]" />{{ suggestion.text }}
    </button>
  </div>
</template>

<style scoped src="./styles/PromptSuggestions.css"></style>
