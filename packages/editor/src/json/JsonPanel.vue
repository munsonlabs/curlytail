<script setup lang="ts">
import { ref, watch } from 'vue'
import { BaseFormField, BaseTextarea } from '@curlytail/pegboard'
import '../editorIcons'
import { definitionFrom, jsonOf } from './jsonText'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const text = ref(jsonOf(studio.selected))
const error = ref<string>()

// Left alone when it already says the widget, so what's being typed is never rewritten under the cursor.
watch(
  () => studio.selected,
  (selected) => {
    const typed = definitionFrom(text.value).definition
    if (typed && jsonOf(typed) === jsonOf(selected)) return
    text.value = jsonOf(selected)
    error.value = undefined
  },
)

function edit(typed: string | null | undefined) {
  text.value = typed ?? ''
  const { definition, error: why } = definitionFrom(text.value)
  error.value = why
  if (definition && jsonOf(definition) !== jsonOf(studio.selected)) studio.apply(definition)
}
</script>

<template>
  <div class="json-panel">
    <BaseFormField class="json-panel-body" :error="error" :ui="{ error: 'json-panel-error' }">
      <BaseTextarea
        class="json-panel-box"
        :ui="{ base: 'json-panel-text' }"
        aria-label="The widget as JSON"
        spellcheck="false"
        variant="soft"
        :rows="16"
        :model-value="text"
        @update:model-value="edit"
      />
    </BaseFormField>
  </div>
</template>

<style scoped>
.json-panel-body {
  padding: 0.75rem;
}

.json-panel-box {
  width: 100%;
}
</style>
