<script setup lang="ts">
import { computed } from 'vue'
import type { TokenValues } from '@curlytail/core'
import { BaseCaption, BaseSwitch, EditorSegmented } from '@curlytail/pegboard'
import type { TokenFont } from '@curlytail/pegboard'
import PluginSlot from '../plugins/PluginSlot.vue'
import { useStudio } from '../state/createStudio'
import type { ThemeScope } from '../state/useLook'
import ThemeTokens from './ThemeTokens.vue'

const editor = useEditor()
const SCOPES = [
  { value: 'library', label: 'All widgets', icon: 'i-lucide-library' },
  { value: 'widget', label: 'This widget', icon: 'i-lucide-square' },
]
const scope = computed({ get: () => studio.themeScope, set: (value: string | number) => (studio.themeScope = value as ThemeScope) })
const fonts = computed(() => studio.service<{ families(): TokenFont[] }>('fonts')?.families() ?? [])

const values = computed(() => (studio.themeScope === 'library' ? studio.vars : (studio.selected?.vars ?? {})))
// The kit's first theme names what the library's look goes over; the library's own name, when the host gives one.
const kitTheme = computed(() => editor.props.kit.themes[0]?.label ?? editor.props.kit.themes[0]?.id ?? 'its own')
function setFixed(on: boolean) {
  editor.apply((draft) => {
    if (on) draft.fixedColors = true
    else delete draft.fixedColors
  })
}
function change(next: TokenValues, options?: { record?: boolean }) {
  if (editor.themeScope === 'library') return editor.setVars(next)
  editor.apply((draft) => {
    if (Object.keys(next).length) draft.vars = next
    else delete draft.vars
  }, options)
}
</script>

<template>
  <section class="theme-tab">
    <EditorSegmented v-model="scope" :items="SCOPES" label="Whose theme" />
    <PluginSlot part="themeTools" />
    <BaseCaption
      :text="
        editor.themeScope === 'library'
          ? `Over the kit’s theme (${kitTheme}) for every widget, published with them. A widget’s own theme goes over this. Give a colour a light and a dark value to follow dark mode.`
          : 'Over every widget’s theme for this widget only. Leave a token empty to keep the theme’s; give a colour a light and a dark value to follow dark mode.'
      "
    />
    <BaseSwitch
      v-if="editor.themeScope === 'widget' && editor.selected"
      class="theme-tab-fixed"
      :model-value="!!editor.selected.fixedColors"
      label="Same colours in light and dark"
      description="For a widget that’s meant to look the same either way, like an always-dark video tile."
      size="xs"
      @update:model-value="setFixed(!!$event)"
    />
    <ThemeTokens
      :kit="editor.props.kit"
      :model-value="values"
      :fonts="fonts"
      :scope="editor.themeScope === 'library' ? 'every widget' : (editor.selected?.name ?? 'this widget')"
      @update:model-value="change"
    />
  </section>
</template>

<style scoped>
.theme-tab {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
}
</style>
