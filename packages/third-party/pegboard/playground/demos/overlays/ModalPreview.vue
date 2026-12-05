<script setup lang="ts">
import { BaseButton, BaseFormField, BaseInput, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface float class="modal-preview">
    <div class="modal-preview-head">
      <h4 class="modal-preview-title">Rename</h4>
      <p class="modal-preview-text">Enter saves, as the button does.</p>
    </div>
    <BaseFormField label="Title">
      <BaseInput model-value="Home" class="modal-preview-input" />
    </BaseFormField>
    <div class="modal-preview-foot">
      <BaseButton label="Cancel" color="neutral" variant="ghost" />
      <BaseButton label="Save" color="neutral" />
    </div>
  </EditorSurface>
</template>

<style scoped>
.modal-preview {
  display: grid;
  gap: 1rem;
  width: 22rem;
  padding: 1.25rem;
}
.modal-preview-head {
  display: grid;
  gap: 0.25rem;
}
.modal-preview-title {
  font-size: 1rem;
  font-weight: 600;
}
.modal-preview-text {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.modal-preview-input {
  width: 100%;
}
.modal-preview-foot {
  display: flex;
  justify-content: end;
  gap: 0.5rem;
}
</style>
