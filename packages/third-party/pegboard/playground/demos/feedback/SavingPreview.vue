<script setup lang="ts">
import { BaseInput, SaveProblem } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="saving-preview">
    <SaveProblem error="The network went away." what="this page" />
    <BaseInput model-value="Rail strike called off" aria-label="Title" class="saving-preview-field" />
  </div>
</template>

<style scoped>
.saving-preview {
  display: grid;
  gap: 0.75rem;
  width: 22rem;
}
/* Where the page's top would be, not the window's. */
.saving-preview :deep(.save-problem) {
  position: static;
  translate: none;
}
.saving-preview-field {
  width: 100%;
}
</style>
