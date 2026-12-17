<script setup lang="ts">
import { computed } from 'vue'
import { ContextPopover } from '@curlytail/editor'
import { BaseButton, BaseSeparator, BaseTooltip, EditorChoice, EditorPill } from '@curlytail/pegboard'
import type { DockPanel } from '@curlytail/pegboard/docks'
import { useLayoutEditor } from '../editor/useLayoutEditor'

defineProps<{ panels: DockPanel[] }>()
const editor = useLayoutEditor()

const variants = computed(() => [
  { value: 'auto', label: `Automatic: ${editor.drawnWith}`, icon: 'i-lucide-wand-sparkles' },
  { value: 'base', label: 'Base', icon: 'i-lucide-square' },
  ...(editor.layout.variants ?? []).map((each) => ({ value: each.id, label: each.label ?? each.id, icon: 'i-lucide-git-branch' })),
])
const pinned = computed({ get: () => editor.pinned, set: (value: string | number) => (editor.pinned = String(value)) })
const pinnedText = computed(() => variants.value.find((each) => each.value === editor.pinned)?.label ?? editor.pinned)
</script>

<template>
  <EditorPill class="bottom-bar" data-bottom-bar role="toolbar" aria-label="Variant, who's reading and panels">
    <template v-if="!editor.simple">
      <EditorChoice v-model="pinned" :items="variants" label="Which variant draws" as="menu" :text="pinnedText" />
      <ContextPopover v-if="editor.context" :context="editor.reading" />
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
