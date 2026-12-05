<script setup lang="ts">
import { BaseBadge, BaseButton, BaseKbd } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="buttons-preview">
    <div class="buttons-preview-row">
      <BaseButton label="Publish" icon="i-lucide-send" size="lg" />
      <BaseButton label="Preview" color="neutral" variant="outline" size="lg" />
      <BaseButton icon="i-lucide-x" color="neutral" variant="ghost" size="lg" aria-label="Close" />
    </div>
    <div class="buttons-preview-row">
      <BaseButton label="Save" color="neutral" />
      <BaseButton label="Soft" color="primary" variant="soft" />
      <BaseButton label="Delete" color="error" variant="subtle" />
      <BaseButton label="Saving" color="neutral" variant="soft" loading />
    </div>
    <div class="buttons-preview-row">
      <BaseBadge label="Live" color="success" variant="soft" />
      <BaseBadge label="Draft" color="neutral" variant="outline" />
      <BaseBadge label="New" color="primary" />
      <BaseKbd value="meta" /><BaseKbd value="k" />
    </div>
  </div>
</template>

<style scoped>
.buttons-preview {
  display: grid;
  justify-items: center;
  gap: 1rem;
}
.buttons-preview-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
