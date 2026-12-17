<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, CanvasHint } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { variantHint } from './variantHint'

const editor = useLayoutEditor()
const hint = computed(() => (editor.simple ? undefined : variantHint(editor.layout, editor.pinned, editor.drawnWith)))
const labelOf = (id: string) => editor.layout.variants?.find((each) => each.id === id)?.label ?? id
</script>

<template>
  <CanvasHint v-if="hint && 'editing' in hint" tone="warning" icon="i-lucide-git-branch" label="Editing a variant:">
    <span><strong>{{ labelOf(hint.editing) }}</strong>. Changes go to its overrides.</span>
    <template #actions>
      <BaseButton label="Back to base" size="sm" color="warning" variant="soft" @click="editor.pinned = 'auto'" />
    </template>
  </CanvasHint>
  <CanvasHint v-else-if="hint" icon="i-lucide-git-branch">
    <span v-if="'drawn' in hint"
      >For this reader on a {{ editor.width }}px page: <strong>{{ labelOf(hint.drawn) }}</strong>. Edits go to the base.</span
    >
    <span v-else-if="'base' in hint">Drawing the base, whoever's reading.</span>
    <span v-else>For this reader on a {{ editor.width }}px page, no variant holds: the base draws.</span>
    <template #actions>
      <BaseButton
        v-if="'drawn' in hint"
        :label="`Edit ${labelOf(hint.drawn)}`"
        size="sm"
        color="neutral"
        variant="soft"
        @click="editor.pinned = hint.drawn"
      />
      <BaseButton v-if="'base' in hint" label="Automatic" size="sm" color="neutral" variant="soft" @click="editor.pinned = 'auto'" />
    </template>
  </CanvasHint>
</template>
