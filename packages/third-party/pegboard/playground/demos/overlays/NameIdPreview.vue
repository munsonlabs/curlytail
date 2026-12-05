<script setup lang="ts">
import { BaseButton, BaseFormField, BaseInput, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface float class="name-id-preview">
    <h4 class="name-id-preview-title">New page</h4>
    <BaseFormField label="Name">
      <BaseInput model-value="Spring issue" class="name-id-preview-input" />
    </BaseFormField>
    <BaseFormField label="Id" description="What it's kept under.">
      <BaseInput model-value="spring-issue" class="name-id-preview-input" />
    </BaseFormField>
    <div class="name-id-preview-foot">
      <BaseButton label="Cancel" color="neutral" variant="ghost" />
      <BaseButton label="Create" color="neutral" />
    </div>
  </EditorSurface>
</template>

<style scoped>
.name-id-preview {
  display: grid;
  gap: 0.75rem;
  width: 20rem;
  padding: 1.25rem;
}
.name-id-preview-title {
  font-size: 1rem;
  font-weight: 600;
}
.name-id-preview-input {
  width: 100%;
}
.name-id-preview-foot {
  display: flex;
  justify-content: end;
  gap: 0.5rem;
}
</style>
