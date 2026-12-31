<script setup lang="ts">
import { computed } from 'vue'
import { BaseSeparator, BaseTooltip, EditorChoice, EditorChoicesMenu, EditorPill } from '@curlytail/pegboard'
import type { ChoiceGroup } from '@curlytail/pegboard'
import { SCHEMES, WIDTHS, widthChoices } from '../canvas/options'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
const widths = computed(() => widthChoices(editor).map((each) => ({ ...each, tip: `${each.label}, ${each.value}px` })))
const schemes = SCHEMES.map((each) => ({ ...each, tip: each.value === 'auto' ? 'As the page is' : each.label }))
const width = computed({ get: () => editor.width, set: (value: string | number) => (editor.width = Number(value)) })
const scheme = computed({ get: () => editor.scheme, set: (value: string | number) => (editor.scheme = value as typeof editor.scheme) })
const both = computed((): ChoiceGroup[] => [
  { items: widths.value, value: editor.width, choose: (value) => (width.value = value) },
  { items: schemes, value: editor.scheme, choose: (value) => (scheme.value = value) },
])
const widthIcon = computed(() => (widths.value.find((each) => each.value === editor.width) ?? WIDTHS[1]!).icon)
</script>

<template>
  <EditorPill
    v-if="editor.selected && editor.compact < 8"
    class="viewport-bar"
    data-top-bar
    data-tour="viewport"
    role="toolbar"
    aria-label="Width and light or dark"
  >
    <EditorChoicesMenu v-if="editor.compact >= 6" :groups="both" label="Width and light or dark" :icon="widthIcon" :text="String(editor.width)" />
    <template v-else>
      <EditorChoice v-model="width" :items="widths" label="Width" :as="editor.compact >= 2 ? 'menu' : 'buttons'" :text="String(editor.width)" />
      <BaseTooltip v-if="editor.compact < 2" text="Drag a frame’s edge for any width">
        <span class="viewport-bar-width" tabindex="0">{{ editor.width }}</span>
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
      <EditorChoice v-model="scheme" :items="schemes" label="Light or dark" :as="editor.compact >= 1 ? 'cycle' : 'buttons'" />
    </template>
  </EditorPill>
</template>

<style scoped>
.viewport-bar-width {
  padding-inline: 0.25rem 0.375rem;
  color: var(--editor-text-muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
</style>
