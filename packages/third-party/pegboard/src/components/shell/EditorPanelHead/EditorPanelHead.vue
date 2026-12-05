<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { EditorPanelHeadProps } from './scripts/EditorPanelHead.types'

defineProps<EditorPanelHeadProps>()
</script>

<template>
  <header data-slot="root" :class="['editor-panel-head', ui?.root]">
    <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['editor-panel-head-icon', ui?.icon]" />
    <slot>
      <span data-slot="label" :class="['editor-panel-head-label', ui?.label]">{{ label }}</span>
    </slot>
    <span v-if="$slots.actions" data-slot="actions" :class="['editor-panel-head-actions', ui?.actions]"><slot name="actions" /></span>
  </header>
</template>

<style scoped src="./styles/EditorPanelHead.css"></style>
