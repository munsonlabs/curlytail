<script setup lang="ts">
import { AiMark } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Marks">
      <SpecimenItem label="Sparkle"><AiMark label="AI" /></SpecimenItem>
      <SpecimenItem label="Another icon"><AiMark icon="i-lucide-search" label="AI search" /></SpecimenItem>
      <SpecimenItem label="Larger"><AiMark label="AI" class="ai-mark-demo-large" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Before the AI's words">
      <p class="ai-mark-demo-line"><AiMark /> Made three widgets from the front page.</p>
      <h3 class="ai-mark-demo-heading"><AiMark /> Ask the AI</h3>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.ai-mark-demo-large {
  --ai-mark-size: 2rem;
  --ai-mark-icon-size: 1.125rem;
  --ai-mark-radius: var(--editor-radius-card);
}
.ai-mark-demo-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}
.ai-mark-demo-heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
