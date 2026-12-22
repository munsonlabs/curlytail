<script setup lang="ts">
import { computed } from 'vue'
import {
  BaseButton,
  BaseDropdownMenu,
  BaseSeparator,
  BaseTooltip,
  EditorPill,
  EditorSegmented,
  ThemeButton,
  undoControls,
  useThemeMenu,
} from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import IssuesButton from '../json/IssuesButton.vue'
import PluginSlot from '../plugins/PluginSlot.vue'
import { useStudio } from '../state/createStudio'
import { EDITOR_MODES, editorModeItem } from './editorModes'
import { viewportMenu } from './viewportMenu'
import type { EditorMode } from './editorModes'

const studio = useStudio()
const history = undoControls({ undo: studio.undo, redo: studio.redo, canUndo: () => studio.canUndo, canRedo: () => studio.canRedo })
const theme = useThemeMenu()
const pluginsFolded = computed(() => studio.compact >= 4)
const folded = computed(() => studio.compact >= 5)
const viewport = viewportMenu(studio)
const pluginItems = computed(() =>
  pluginsFolded.value ? studio.shownParts('toolbarStart').flatMap((part) => (part.menu ? [part.menu(studio)] : [])) : [],
)
const more = computed((): BaseMenuItem[][] => [
  ...(studio.compact >= 9 && studio.selected ? [viewport.value] : []),
  ...(studio.compact >= 8 ? [history.menu.value] : []),
  ...(pluginItems.value.length ? [pluginItems.value] : []),
  ...(folded.value ? [[editorModeItem(studio.mode, (picked) => (studio.mode = picked)), ...(theme.pickable ? [theme.item.value] : [])]] : []),
  [
    { label: 'Every command', icon: 'i-lucide-command', kbds: ['meta', 'k'], onSelect: () => (studio.open.palette = true) },
    { label: 'Keyboard shortcuts', icon: 'i-lucide-keyboard', kbds: ['?'], onSelect: () => (studio.open.shortcuts = true) },
    { label: 'Take the tour', icon: 'i-lucide-circle-help', onSelect: () => studio.tour?.start() },
  ],
])
const mode = computed({ get: () => studio.mode, set: (value: string) => (studio.mode = value as EditorMode) })
</script>

<template>
  <EditorPill class="tool-bar" data-top-bar role="toolbar" aria-label="Studio">
    <template v-if="!folded">
      <BaseTooltip text="Simple sets words, pictures and colours; Full adds when it draws, variants, data, actions and the JSON">
        <EditorSegmented v-model="mode" :items="EDITOR_MODES" label="Editor mode" size="sm" />
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
    </template>
    <template v-if="studio.compact < 8">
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
    <PluginSlot part="toolbarStart" :folded="pluginsFolded" />
    <IssuesButton v-if="studio.selected && (studio.compact < 10 || studio.issues.length)" />
    <BaseSeparator v-if="studio.compact < 10 || studio.issues.length" orientation="vertical" />
    <ThemeButton v-if="!folded" />
    <BaseDropdownMenu :items="more" :content="{ align: 'end' }">
      <BaseButton class="tool-bar-more" data-tour="help" icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
    </BaseDropdownMenu>
    <PluginSlot part="toolbar" />
    <slot />
  </EditorPill>
</template>
