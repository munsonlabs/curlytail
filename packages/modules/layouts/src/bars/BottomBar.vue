<script setup lang="ts">
import { ContextPopover } from '@curlytail/editor'
import { BaseButton, BaseSeparator, BaseTooltip, EditorPill } from '@curlytail/pegboard'
import type { DockPanel } from '@curlytail/pegboard/docks'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import LayoutVariants from './LayoutVariants.vue'

defineProps<{ panels: DockPanel[] }>()
const editor = useLayoutEditor()
</script>

<template>
  <EditorPill class="bottom-bar" data-bottom-bar role="toolbar" aria-label="Variant, who's reading and panels">
    <template v-if="!editor.simple">
      <LayoutVariants />
      <ContextPopover v-if="editor.context" :context="editor.reading" :kit="editor.props.kit" />
      <BaseSeparator v-if="panels.length" orientation="vertical" />
    </template>
    <BaseTooltip v-for="panel in panels" :key="panel.id" :text="panel.label">
      <BaseButton
        :icon="panel.icon"
        color="neutral"
        :data-panel-button="panel.id"
        :variant="editor.docks.shown(panel.id) ? 'soft' : 'ghost'"
        :aria-label="panel.label"
        :aria-pressed="editor.docks.shown(panel.id)"
        @click="editor.docks.togglePanel(panel.id)"
      />
    </BaseTooltip>
  </EditorPill>
</template>
