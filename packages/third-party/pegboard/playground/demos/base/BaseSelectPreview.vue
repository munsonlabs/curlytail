<script setup lang="ts">
import { BaseCombobox, BaseFormField, BaseSelect } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="select-preview">
    <BaseFormField label="Align">
      <BaseSelect :items="['Start', 'Centre', 'End']" model-value="Centre" icon="i-lucide-align-center" class="select-preview-wide" />
    </BaseFormField>
    <BaseFormField label="Font">
      <BaseCombobox :items="['Inter', 'Geist', 'Fraunces']" model-value="Fraunces" class="select-preview-wide" />
    </BaseFormField>
    <BaseFormField label="Tags">
      <BaseCombobox :items="['news', 'sport', 'culture']" :model-value="['news', 'sport']" multiple variant="soft" class="select-preview-wide" />
    </BaseFormField>
  </div>
</template>

<style scoped>
.select-preview {
  display: grid;
  gap: 0.75rem;
  width: 18rem;
}
.select-preview :deep(.select-preview-wide) {
  width: 100%;
}
</style>
