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
import { useEditor } from '../state/createEditor'
import { EDITOR_MODES, editorModeItem } from './editorModes'
import { viewportMenu } from './viewportMenu'
import type { EditorMode } from './editorModes'

const editor = useEditor()
const history = undoControls({ undo: editor.undo, redo: editor.redo, canUndo: () => editor.canUndo, canRedo: () => editor.canRedo })
const theme = useThemeMenu()
const pluginsFolded = computed(() => editor.compact >= 4)
const folded = computed(() => editor.compact >= 5)
const viewport = viewportMenu(editor)
const pluginItems = computed(() =>
  pluginsFolded.value ? editor.shownParts('toolbarStart').flatMap((part) => (part.menu ? [part.menu(editor)] : [])) : [],
)
const more = computed((): BaseMenuItem[][] => [
  ...(editor.compact >= 9 && editor.selected ? [viewport.value] : []),
  ...(editor.compact >= 8 ? [history.menu.value] : []),
  ...(pluginItems.value.length ? [pluginItems.value] : []),
  ...(folded.value ? [[editorModeItem(editor.mode, (picked) => (editor.mode = picked)), ...(theme.pickable ? [theme.item.value] : [])]] : []),
  [
    { label: 'Every command', icon: 'i-lucide-command', kbds: ['meta', 'k'], onSelect: () => (editor.open.palette = true) },
    { label: 'Keyboard shortcuts', icon: 'i-lucide-keyboard', kbds: ['?'], onSelect: () => (editor.open.shortcuts = true) },
    { label: 'Take the tour', icon: 'i-lucide-circle-help', onSelect: () => editor.tour?.start() },
  ],
])
const mode = computed({ get: () => editor.mode, set: (value: string) => (editor.mode = value as EditorMode) })
</script>

<template>
  <EditorPill class="tool-bar" data-top-bar role="toolbar" aria-label="Editor">
    <template v-if="!folded">
      <BaseTooltip text="Simple sets words, pictures and colours; Full adds when it draws, variants, data, actions and the JSON">
        <EditorSegmented v-model="mode" :items="EDITOR_MODES" label="Editor mode" size="sm" />
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
    </template>
    <template v-if="editor.compact < 8">
      <BaseTooltip v-for="(button, at) in history.buttons.value" :key="button.label" :text="button.label" :kbds="button.kbds">
        <BaseButton
          :class="at ? 'tool-bar-redo' : 'tool-bar-undo'"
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
    <IssuesButton v-if="editor.selected && (editor.compact < 10 || editor.issues.length)" />
    <BaseSeparator v-if="editor.compact < 10 || editor.issues.length" orientation="vertical" />
    <ThemeButton v-if="!folded" />
    <BaseDropdownMenu :items="more" :content="{ align: 'end' }">
      <BaseButton class="tool-bar-more" data-tour="help" icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
    </BaseDropdownMenu>
    <PluginSlot part="toolbar" />
    <slot />
  </EditorPill>
</template>
