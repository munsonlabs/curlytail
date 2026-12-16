<script setup lang="ts">
import { computed } from 'vue'
import type { TokenValues } from '@curlytail/core'
import { BaseCaption, EditorSegmented } from '@curlytail/pegboard'
import type { TokenFont } from '@curlytail/pegboard'
import PluginSlot from '../plugins/PluginSlot.vue'
import { useStudio } from '../state/createStudio'
import type { ThemeScope } from '../state/useLook'
import ThemeTokens from './ThemeTokens.vue'

const studio = useStudio()
const SCOPES = [
  { value: 'library', label: 'All widgets', icon: 'i-lucide-library' },
  { value: 'widget', label: 'This widget', icon: 'i-lucide-square' },
]
const scope = computed({ get: () => studio.themeScope, set: (value: string | number) => (studio.themeScope = value as ThemeScope) })
const fonts = computed(() => studio.service<{ families(): TokenFont[] }>('fonts')?.families() ?? [])

const values = computed(() => (studio.themeScope === 'library' ? studio.vars : (studio.selected?.vars ?? {})))
function change(next: TokenValues, options?: { record?: boolean }) {
  if (studio.themeScope === 'library') return studio.setVars(next)
  studio.apply((draft) => {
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
        studio.themeScope === 'library'
          ? 'Over the kit’s theme, for every widget. A widget’s own theme goes over this.'
          : 'Over every widget’s theme, for this widget only.'
      "
    />
    <ThemeTokens
      :kit="studio.props.kit"
      :model-value="values"
      :fonts="fonts"
      :scope="studio.themeScope === 'library' ? 'every widget' : (studio.selected?.name ?? 'this widget')"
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
