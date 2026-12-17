<script setup lang="ts">
import { BaseInput, EditorPill } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'

const editor = useLayoutEditor()
function rename(event: Event) {
  const name = (event.target as HTMLInputElement).value.trim()
  editor.apply({ ...editor.layout, name: name || editor.layout.id })
}
</script>

<template>
  <EditorPill class="name-bar" data-top-bar role="toolbar" aria-label="Layout">
    <slot />
    <BaseInput
      :model-value="editor.layout.name ?? editor.layout.id"
      variant="ghost"
      class="name-bar-name"
      :class="{ 'name-bar-name-short': editor.compact >= 5, 'name-bar-name-shorter': editor.compact >= 7 }"
      aria-label="The layout's name"
      @change="rename"
    />
  </EditorPill>
</template>

<style scoped>
/* As wide as the name, up to a width that narrows as the bars fold. */
.name-bar-name :deep(input) {
  field-sizing: content;
  min-width: 3rem;
  max-width: 12rem;
}

.name-bar-name :deep(input:focus) {
  box-shadow: 0 0 0 1px var(--editor-primary);
}

.name-bar-name-short :deep(input) {
  max-width: 7rem;
}

.name-bar-name-shorter :deep(input) {
  max-width: 4.5rem;
}
</style>
