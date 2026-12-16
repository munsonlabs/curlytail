<script setup lang="ts">
import { computed } from 'vue'
import { BaseSeparator, EditorChoice, EditorChoicesMenu, EditorPill } from '@curlytail/pegboard'
import type { ChoiceGroup } from '@curlytail/pegboard'
import { SCHEMES, WIDTHS } from '../canvas/options'
import { useStudio } from '../state/createStudio'

const editor = useEditor()
const widths = WIDTHS.map((each) => ({ ...each, tip: `${each.label}, ${each.value}px` }))
const schemes = SCHEMES.map((each) => ({ ...each, tip: each.value === 'auto' ? 'As the page is' : each.label }))
const width = computed({ get: () => editor.width, set: (value: string | number) => (editor.width = Number(value)) })
const scheme = computed({ get: () => editor.scheme, set: (value: string | number) => (editor.scheme = value as typeof editor.scheme) })
const both = computed((): ChoiceGroup[] => [
  { items: widths, value: editor.width, choose: (value) => (width.value = value) },
  { items: schemes, value: editor.scheme, choose: (value) => (scheme.value = value) },
])
const widthIcon = computed(() => (WIDTHS.find((each) => each.value === editor.width) ?? WIDTHS[1]!).icon)
</script>

<template>
  <EditorPill
    v-if="studio.selected && studio.compact < 8"
    class="viewport-bar"
    data-top-bar
    data-tour="viewport"
    role="toolbar"
    aria-label="Width and light or dark"
  >
    <EditorChoicesMenu
      v-if="studio.compact >= 4"
      :groups="both"
      label="Width and light or dark"
      :icon="widthIcon"
      :text="studio.compact >= 7 ? undefined : String(studio.width)"
    />
    <template v-else>
      <EditorChoice v-model="width" :items="widths" label="Width" :as="studio.compact >= 2 ? 'menu' : 'buttons'" :text="String(studio.width)" />
      <span v-if="studio.compact < 2" class="viewport-bar-width">{{ studio.width }}</span>
      <BaseSeparator orientation="vertical" />
      <EditorChoice v-model="scheme" :items="schemes" label="Light or dark" :as="studio.compact >= 1 ? 'cycle' : 'buttons'" />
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
