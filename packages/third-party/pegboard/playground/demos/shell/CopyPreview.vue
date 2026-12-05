<script setup lang="ts">
import { BaseButton, CopyButton } from '@munsonlabs/pegboard'

const JSON_TEXT = JSON.stringify({ id: 'card', root: { type: 'Stack' } }, null, 2)
</script>

<template>
  <pre class="copy-preview-text">{{ JSON_TEXT }}</pre>
  <div class="copy-preview-buttons">
    <CopyButton :text="JSON_TEXT" variant="outline" />
    <BaseButton color="neutral" icon="i-lucide-download" label="Download card.json" />
  </div>
</template>

<style scoped>
.copy-preview-text {
  padding: 0.75rem 1rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.8125rem;
}
.copy-preview-buttons {
  display: flex;
  gap: 0.5rem;
}
</style>
