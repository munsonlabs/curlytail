<script setup lang="ts">
import { computed } from 'vue'
import type { SchemePreference } from '@curlytail/core'
import { SCHEMES } from '@curlytail/editor'
import { BaseSeparator, EditorChoice, EditorChoicesMenu, EditorPill } from '@curlytail/pegboard'
import type { ChoiceGroup } from '@curlytail/pegboard'
import { useLayoutEditor, WIDTHS } from '../editor/useLayoutEditor'

const editor = useLayoutEditor()
const widths = WIDTHS.map(({ value, label, icon }) => ({ value, label, icon }))
// The page's, as the widget editor's: never the device's.
const schemes = SCHEMES.map((each) => ({ ...each, tip: each.value === 'auto' ? 'As the page is' : each.label }))
const breakpoint = computed({
  get: () => editor.breakpoint,
  set: (value: string | number) => (editor.breakpoint = value as typeof editor.breakpoint),
})
const scheme = computed({ get: () => editor.scheme, set: (value: string | number) => (editor.scheme = value as SchemePreference) })
const both = computed((): ChoiceGroup[] => [
  { items: widths, value: editor.breakpoint, choose: (value) => (breakpoint.value = value) },
  { items: schemes, value: editor.scheme, choose: (value) => (scheme.value = value) },
])
const icon = computed(() => WIDTHS.find((each) => each.value === editor.breakpoint)!.icon)
</script>

<template>
  <EditorPill class="view-bar" data-top-bar role="toolbar" aria-label="Width and light or dark">
    <EditorChoicesMenu v-if="editor.compact >= 6" :groups="both" label="Width and light or dark" :icon="icon" :text="String(editor.width)" />
    <template v-else>
      <EditorChoice v-model="breakpoint" :items="widths" label="Width" :as="editor.compact >= 3 ? 'menu' : 'buttons'" :text="String(editor.width)" />
      <BaseSeparator orientation="vertical" />
      <EditorChoice v-model="scheme" :items="schemes" label="Light or dark" :as="editor.compact >= 2 ? 'cycle' : 'buttons'" />
    </template>
  </EditorPill>
</template>
