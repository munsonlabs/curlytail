<script setup lang="ts">
import { computed } from 'vue'
import { BaseSeparator, BaseTooltip, EditorChoice, EditorChoicesMenu, EditorPill } from '@curlytail/pegboard'
import type { ChoiceGroup } from '@curlytail/pegboard'
import { SCHEMES, WIDTHS } from '../canvas/options'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const widths = WIDTHS.map((each) => ({ ...each, tip: `${each.label}, ${each.value}px` }))
const schemes = SCHEMES.map((each) => ({ ...each, tip: each.value === 'auto' ? 'As the page is' : each.label }))
const width = computed({ get: () => studio.width, set: (value: string | number) => (studio.width = Number(value)) })
const scheme = computed({ get: () => studio.scheme, set: (value: string | number) => (studio.scheme = value as typeof studio.scheme) })
const both = computed((): ChoiceGroup[] => [
  { items: widths, value: studio.width, choose: (value) => (width.value = value) },
  { items: schemes, value: studio.scheme, choose: (value) => (scheme.value = value) },
])
const widthIcon = computed(() => (WIDTHS.find((each) => each.value === studio.width) ?? WIDTHS[1]!).icon)
</script>

<template>
  <EditorPill
    v-if="studio.selected && studio.compact < 9"
    class="viewport-bar"
    data-top-bar
    data-tour="viewport"
    role="toolbar"
    aria-label="Width and light or dark"
  >
    <EditorChoicesMenu v-if="studio.compact >= 7" :groups="both" label="Width and light or dark" :icon="widthIcon" :text="String(studio.width)" />
    <template v-else>
      <EditorChoice v-model="width" :items="widths" label="Width" :as="studio.compact >= 3 ? 'menu' : 'buttons'" :text="String(studio.width)" />
      <BaseTooltip v-if="studio.compact < 3" text="Drag a frame’s edge for any width">
        <span class="viewport-bar-width" tabindex="0">{{ studio.width }}</span>
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
      <EditorChoice v-model="scheme" :items="schemes" label="Light or dark" :as="studio.compact >= 2 ? 'cycle' : 'buttons'" />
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
