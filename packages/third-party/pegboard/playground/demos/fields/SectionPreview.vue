<script setup lang="ts">
import { BaseFormField, BaseInput, EditorSection, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface class="section-preview">
    <EditorSection label="Content" changed="Title">
      <BaseFormField label="Title" class="section-preview-field">
        <BaseInput model-value="Rail strike called off" size="sm" class="section-preview-input" />
      </BaseFormField>
    </EditorSection>
    <EditorSection label="Layout" :open="false" />
    <EditorSection label="Style" :open="false" />
  </EditorSurface>
</template>

<style scoped>
.section-preview {
  width: 18rem;
}
.section-preview-field {
  padding: 0.25rem 0.75rem 0.75rem;
}
.section-preview-input {
  width: 100%;
}
</style>
