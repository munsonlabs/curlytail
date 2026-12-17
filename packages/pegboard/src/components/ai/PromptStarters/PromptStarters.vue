<script setup lang="ts">
import SiteIcon from '../../base/SiteIcon/SiteIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import type { PromptStarter } from '../../../types/ai'
import type { PromptStartersProps } from './scripts/PromptStarters.types'

const props = withDefaults(defineProps<PromptStartersProps>(), { columns: 3 })
const emit = defineEmits<{ pick: [starter: PromptStarter] }>()
const labels = useLabels()
</script>

<template>
  <div
    role="group"
    :aria-label="label ?? labels.promptStartersLabel"
    data-slot="root"
    :class="['prompt-starters', ui?.root]"
    :style="{ '--prompt-starters-columns': props.columns, '--prompt-starters-phone-columns': Math.max(1, Math.floor(props.columns / 2)) }"
  >
    <button
      v-for="starter in items"
      :key="starter.id"
      type="button"
      data-slot="item"
      :class="['prompt-starters-item', ui?.item]"
      :style="starter.color ? { '--prompt-starter-color': starter.color } : undefined"
      @click="emit('pick', starter)"
    >
      <span data-slot="icon" :class="['prompt-starters-icon', ui?.icon]"><SiteIcon :url="starter.site" :icon="starter.icon" /></span>
      <span data-slot="title" :class="['prompt-starters-title', ui?.title]">{{ starter.title }}</span>
      <span v-if="starter.description" data-slot="description" :class="['prompt-starters-description', ui?.description]">{{
        starter.description
      }}</span>
    </button>
  </div>
</template>

<style scoped src="./styles/PromptStarters.css"></style>
