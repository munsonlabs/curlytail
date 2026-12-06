<script setup>
import { ref, watch } from 'vue'
import { definitionFrom, jsonOf } from './jsonText.js'
import { useStudio } from '../state/createStudio.js'

/** The open widget as JSON, to read or type into: each edit that's a widget is applied, one that isn't says why. */
const studio = useStudio()
const text = ref(jsonOf(studio.selected))
const error = ref()

// Another widget, or an edit from elsewhere (a prop, undo): shown, unless it's what the text already says.
watch(
  () => studio.selected,
  (selected) => {
    const typed = definitionFrom(text.value).definition
    if (!typed || jsonOf(typed) !== jsonOf(selected)) {
      text.value = jsonOf(selected)
      error.value = undefined
    }
  },
)

function edit(value) {
  text.value = value
  const { definition, error: why } = definitionFrom(value)
  error.value = why
  if (definition && jsonOf(definition) !== jsonOf(studio.selected)) studio.apply(definition)
}
</script>

<template>
  <section class="json-panel">
    <h2 class="json-panel-title">JSON</h2>
    <textarea class="json-panel-text" spellcheck="false" :value="text" @input="edit($event.target.value)" />
    <p v-if="error" class="json-panel-error">{{ error }}</p>
  </section>
</template>

<style scoped>
.json-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.json-panel-title {
  margin: 0;
  font-size: 1rem;
}
.json-panel-text {
  min-height: 280px;
  font: 0.8rem/1.4 ui-monospace, monospace;
  resize: vertical;
}
.json-panel-error {
  margin: 0;
  color: #b91c1c;
}
</style>
