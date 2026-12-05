<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { EditorSectionProps } from './scripts/EditorSection.types'

defineProps<EditorSectionProps>()
const open = defineModel<boolean>('open', { default: true })
const labels = useLabels()
</script>

<template>
  <section data-slot="root" :class="['editor-section', ui?.root]" :data-flush="flush || undefined" :data-open="open || undefined">
    <div data-slot="head" :class="['editor-section-head', ui?.head]">
      <button type="button" data-slot="toggle" :class="['editor-section-toggle', ui?.toggle]" :aria-expanded="open" @click="open = !open">
        <span data-slot="label" :class="['editor-label', ui?.label]">{{ label }}</span>
        <span
          v-if="changed"
          role="img"
          data-slot="dot"
          :class="['editor-section-dot', ui?.dot]"
          :aria-label="fillLabel(labels.sectionChanged, { what: changed })"
        />
        <BaseIcon
          :name="open ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
          data-slot="chevron"
          :class="['editor-section-chevron', 'editor-directional', ui?.chevron]"
        />
      </button>
      <slot name="actions" />
    </div>
    <div v-show="open" data-slot="body" :class="['editor-section-body', ui?.body]">
      <slot />
    </div>
  </section>
</template>

<style scoped src="./styles/EditorSection.css"></style>
