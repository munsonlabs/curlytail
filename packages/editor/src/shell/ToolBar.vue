<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, ThemeButton, undoControls, useThemeMenu } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import IssuesButton from '../json/IssuesButton.vue'
import { useStudio } from '../state/createStudio'
import { viewportMenu } from './viewportMenu'

const studio = useStudio()
const history = undoControls({
  undo: () => studio.undo(),
  redo: () => studio.redo(),
  canUndo: () => studio.canUndo,
  canRedo: () => studio.canRedo,
})
const theme = useThemeMenu()
const viewport = viewportMenu(studio)
const more = computed((): BaseMenuItem[][] => [
  ...(studio.compact >= 8 && studio.selected ? [viewport.value] : []),
  ...(studio.compact >= 5 ? [history.menu.value] : []),
  ...(studio.compact >= 3 ? [[theme.item.value]] : []),
])
</script>

<template>
  <EditorPill class="tool-bar" data-top-bar role="toolbar" aria-label="Studio">
    <template v-if="studio.compact < 5">
      <BaseTooltip v-for="(button, at) in history.buttons.value" :key="button.label" :text="button.label" :kbds="button.kbds">
        <BaseButton
          :class="at ? 'studio-redo' : 'studio-undo'"
          :icon="button.icon"
          color="neutral"
          variant="ghost"
          :aria-label="button.label"
          :disabled="button.disabled"
          @click="button.onClick"
        />
      </BaseTooltip>
    </template>
    <IssuesButton v-if="studio.selected && (studio.compact < 9 || studio.issues.length)" />
    <template v-if="studio.compact < 3">
      <BaseSeparator orientation="vertical" />
      <ThemeButton />
    </template>
    <BaseDropdownMenu v-if="more.length" :items="more" :content="{ align: 'end' }">
      <BaseButton class="tool-bar-more" icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
    </BaseDropdownMenu>
  </EditorPill>
</template>
