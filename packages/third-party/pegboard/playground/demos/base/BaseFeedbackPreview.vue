<script setup lang="ts">
import { BaseAlert } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="feedback-preview">
    <BaseAlert color="neutral" variant="subtle" icon="i-lucide-server-off" title="No server" description="Is the studio’s server running?" />
    <div class="feedback-preview-row">
      <BaseAlert color="success" variant="soft" icon="i-lucide-check" title="Saved" />
      <BaseAlert color="primary" variant="soft" icon="i-lucide-sparkles" title="New" />
      <BaseAlert color="error" variant="soft" icon="i-lucide-x" title="Offline" />
    </div>
  </div>
</template>

<style scoped>
.feedback-preview {
  display: grid;
  gap: 0.75rem;
  width: 24rem;
}
.feedback-preview-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}
</style>
