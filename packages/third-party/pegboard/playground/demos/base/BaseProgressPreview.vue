<script setup lang="ts">
import { BaseProgress, BaseSpinner } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="progress-preview">
    <BaseProgress :value="65" size="lg" label="Uploading" />
    <BaseProgress :value="3" :max="4" color="success" label="Steps done" />
    <BaseProgress :value="null" size="sm" color="neutral" label="Publishing" />
    <div class="progress-preview-row">
      <BaseSpinner size="sm" />
      <BaseSpinner />
      <BaseSpinner size="lg" color="primary" />
      <BaseSpinner size="xl" color="neutral" />
    </div>
  </div>
</template>

<style scoped>
.progress-preview {
  display: grid;
  gap: 1.25rem;
  width: 20rem;
}
.progress-preview-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.25rem;
}
</style>
