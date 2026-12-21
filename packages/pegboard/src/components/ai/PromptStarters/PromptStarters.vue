<script setup lang="ts">
import { computed } from 'vue'
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import SiteIcon from '../../base/SiteIcon/SiteIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import type { PromptStarter } from '../../../types/ai'
import type { PromptStartersProps } from './scripts/PromptStarters.types'

const props = withDefaults(defineProps<PromptStartersProps>(), { items: () => [], columns: 3 })
const emit = defineEmits<{ pick: [starter: PromptStarter] }>()
const labels = useLabels()
const phoneColumns = computed(() => Math.max(1, Math.floor(props.columns / 2)))
</script>

<template>
  <div
    role="group"
    :aria-label="label ?? labels.promptStartersLabel"
    data-slot="root"
    :class="['prompt-starters', ui?.root]"
    :style="{ '--prompt-starters-columns': columns, '--prompt-starters-phone-columns': phoneColumns }"
    :data-phone-single="phoneColumns === 1 || undefined"
    :aria-busy="loading || undefined"
  >
    <template v-if="loading">
      <span v-for="at in columns" :key="at" data-slot="item" :class="['prompt-starters-item', ui?.item]" data-loading>
        <span data-slot="icon" :class="['prompt-starters-icon', 'prompt-starters-loading-icon', ui?.icon]"><BaseSkeleton /></span>
        <span data-slot="title" :class="['prompt-starters-title', 'prompt-starters-loading-lines', ui?.title]">
          <BaseSkeleton class="prompt-starters-loading-bar" />
        </span>
        <span data-slot="description" :class="['prompt-starters-description', 'prompt-starters-loading-lines', ui?.description]">
          <BaseSkeleton class="prompt-starters-loading-bar" />
          <BaseSkeleton class="prompt-starters-loading-bar" />
        </span>
      </span>
    </template>
    <template v-else>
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
    </template>
  </div>
</template>

<style scoped src="./styles/PromptStarters.css"></style>
