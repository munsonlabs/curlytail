<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, ThemeButton, undoControls, useThemeMenu } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import IssuesButton from '../json/IssuesButton.vue'
import PluginSlot from '../plugins/PluginSlot.vue'
import { useStudio } from '../state/createStudio'
import { viewportMenu } from './viewportMenu'

const studio = useStudio()
const history = undoControls({ undo: studio.undo, redo: studio.redo, canUndo: () => studio.canUndo, canRedo: () => studio.canRedo })
const theme = useThemeMenu()
const folded = computed(() => studio.compact >= 3)
const viewport = viewportMenu(studio)
const pluginItems = computed(() => (folded.value ? studio.shownParts('toolbarStart').flatMap((part) => (part.menu ? [part.menu(studio)] : [])) : []))
const more = computed((): BaseMenuItem[][] => [
  ...(studio.compact >= 8 && studio.selected ? [viewport.value] : []),
  ...(studio.compact >= 5 ? [history.menu.value] : []),
  ...(pluginItems.value.length ? [pluginItems.value] : []),
  ...(folded.value ? [[theme.item.value]] : []),
  [
    { label: 'Every command', icon: 'i-lucide-command', kbds: ['meta', 'k'], onSelect: () => (studio.open.palette = true) },
    { label: 'Keyboard shortcuts', icon: 'i-lucide-keyboard', kbds: ['?'], onSelect: () => (studio.open.shortcuts = true) },
    { label: 'Take the tour', icon: 'i-lucide-circle-help', onSelect: () => studio.tour?.start() },
  ],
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
    <PluginSlot part="toolbarStart" :folded="folded" />
    <IssuesButton v-if="studio.selected && (studio.compact < 9 || studio.issues.length)" />
    <BaseSeparator v-if="studio.compact < 9 || studio.issues.length" orientation="vertical" />
    <ThemeButton v-if="!folded" />
    <BaseDropdownMenu :items="more" :content="{ align: 'end' }">
      <BaseButton class="tool-bar-more" data-tour="help" icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
    </BaseDropdownMenu>
    <PluginSlot part="toolbar" />
    <slot />
  </EditorPill>
</template>
