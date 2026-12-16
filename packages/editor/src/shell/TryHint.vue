<script setup lang="ts">
import { BaseButton, CanvasHint } from '@curlytail/pegboard'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
</script>

<template>
  <CanvasHint v-if="editor.pointer === 'try'" class="try-hint" icon="i-lucide-hand" label="Trying:">
    <span>a tap does what it would for a reader, its actions logged, not run.</span>
    <template #actions>
      <BaseButton label="Back to Select" size="sm" color="neutral" variant="soft" @click="editor.pointer = 'select'" />
    </template>
  </CanvasHint>
</template>
