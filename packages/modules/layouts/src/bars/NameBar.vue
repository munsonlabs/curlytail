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
      :class="{ 'name-bar-name-short': editor.compact >= 5 }"
      aria-label="The layout's name"
      @change="rename"
    />
  </EditorPill>
</template>

<style scoped>
.name-bar-name {
  width: 12rem;
  min-width: 4rem;
}

.name-bar-name-short {
  width: 7rem;
}
</style>
