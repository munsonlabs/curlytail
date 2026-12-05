<script setup lang="ts">
import { PromptField, PromptSuggestions } from '@munsonlabs/pegboard'
</script>

<template>
  <PromptField model-value="" label="What to make" action="Make it" placeholder="Describe a widget to make" class="prompt-preview">
    <template #after>
      <PromptSuggestions :items="['A card for live scores', 'A quote card']" class="prompt-preview-suggestions" />
    </template>
  </PromptField>
</template>

<style scoped>
.prompt-preview {
  width: 28rem;
}
.prompt-preview-suggestions {
  margin-top: 0.875rem;
}
</style>
