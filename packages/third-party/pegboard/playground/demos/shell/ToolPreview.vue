<script setup lang="ts">
import { BaseKbd, EditorPill, ToolToggle } from '@munsonlabs/pegboard'

const TOOLS = [
  { value: 'select', label: 'Select', key: 'v', icon: 'i-lucide-mouse-pointer-2' },
  { value: 'try', label: 'Try', key: 'h', icon: 'i-lucide-hand' },
]
</script>

<template>
  <EditorPill><ToolToggle model-value="select" :items="TOOLS" /></EditorPill>
  <p class="tool-preview-hint"><BaseKbd value="V" /> selects, <BaseKbd value="H" /> tries it out</p>
</template>

<style scoped>
.tool-preview-hint {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
