<script setup lang="ts">
import { BaseInput, EditorSection, EditorSurface, InspectorRow } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface class="inspector-row-preview">
    <EditorSection label="Layout">
      <InspectorRow label="Gap" scrubbable :value="12" :default-value="8">
        <template #default="{ id }"><BaseInput :id="id" :model-value="12" size="xs" variant="soft" /></template>
      </InspectorRow>
      <InspectorRow label="opacity" code :value="1" :default-value="1">
        <template #default="{ id }"><BaseInput :id="id" :model-value="1" size="xs" variant="soft" /></template>
      </InspectorRow>
      <InspectorRow label="Corners" name="Corner radius" mixed>
        <template #default="{ id }"><BaseInput :id="id" placeholder="Mixed" size="xs" variant="soft" /></template>
      </InspectorRow>
    </EditorSection>
  </EditorSurface>
</template>

<style scoped>
.inspector-row-preview {
  width: 18rem;
  font-size: 0.75rem;
}
.inspector-row-preview :deep(.editor-section-body) {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
</style>
