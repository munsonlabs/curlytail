<script setup lang="ts">
import { BaseButton, BaseKbd, SectionMark } from '@munsonlabs/pegboard'
</script>

<template>
  <p class="marks-preview-hint">Press <BaseKbd value="⌘" size="lg" /> <BaseKbd value="K" size="lg" /> for every command.</p>
  <BaseButton color="neutral" size="lg" label="Save">
    <template #trailing><BaseKbd value="⌘S" variant="tint" /></template>
  </BaseButton>
  <SectionMark icon="i-lucide-sparkles" class="marks-preview-section" />
</template>

<style scoped>
.marks-preview-hint {
  font-size: 1rem;
}
.marks-preview-section {
  width: 20rem;
}
</style>
