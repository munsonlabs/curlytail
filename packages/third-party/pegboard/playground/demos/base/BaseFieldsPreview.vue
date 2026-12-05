<script setup lang="ts">
import { BaseFormField, BaseInput, BaseInputNumber, BaseSlider } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="fields-preview">
    <BaseFormField label="Name" description="Shown above the card.">
      <BaseInput model-value="Scores" icon="i-lucide-search" class="fields-preview-wide" />
    </BaseFormField>
    <div class="fields-preview-pair">
      <BaseFormField label="Columns">
        <BaseInputNumber :model-value="3" class="fields-preview-wide" />
      </BaseFormField>
      <BaseFormField label="Gap">
        <BaseSlider :model-value="16" :max="32" aria-label="Gap" />
      </BaseFormField>
    </div>
  </div>
</template>

<style scoped>
.fields-preview {
  display: grid;
  gap: 1rem;
  width: 22rem;
}
.fields-preview-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  gap: 1rem;
}
.fields-preview-wide {
  width: 100%;
}
</style>
