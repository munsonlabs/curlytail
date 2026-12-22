<script setup lang="ts">
import { computed } from 'vue'
import { EDITOR_MODES, editorModeItem } from '@curlytail/editor'
import type { EditorMode } from '@curlytail/editor'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, EditorSegmented, ThemeButton, useThemeMenu } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'

const editor = useLayoutEditor()
const theme = useThemeMenu()
const folded = computed(() => editor.compact >= 4)
const pageMenu = computed(() => (editor.compact >= 5 ? (editor.props.menu?.(editor.apply) ?? []) : []))
const more = computed((): BaseMenuItem[][] => [
  ...(editor.compact >= 7 ? [editor.history.menu] : []),
  ...(pageMenu.value.length ? [pageMenu.value] : []),
  [editorModeItem(editor.mode, (picked) => (editor.mode = picked)), ...(theme.pickable ? [theme.item.value] : [])],
])
const mode = computed({ get: () => editor.mode, set: (value: string) => (editor.mode = value as EditorMode) })
</script>

<template>
  <EditorPill class="tool-bar" data-top-bar role="toolbar" aria-label="Layout editor">
    <template v-if="!folded">
      <BaseTooltip text="Simple lays out widgets; Full adds which pages it's for, conditions, variants and the JSON">
        <EditorSegmented v-model="mode" :items="EDITOR_MODES" label="Layout editor mode" size="sm" />
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
    </template>
    <template v-if="editor.compact < 7">
      <BaseTooltip v-for="button in editor.history.buttons" :key="button.label" :text="button.label" :kbds="button.kbds">
        <BaseButton
          :icon="button.icon"
          color="neutral"
          variant="ghost"
          :aria-label="button.label"
          :disabled="button.disabled"
          @click="button.onClick"
        />
      </BaseTooltip>
    </template>
    <ThemeButton v-if="!folded" />
    <BaseDropdownMenu v-else :items="more" :content="{ align: 'end' }">
      <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
    </BaseDropdownMenu>
    <slot />
  </EditorPill>
</template>
