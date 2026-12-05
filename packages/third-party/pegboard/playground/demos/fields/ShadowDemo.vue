<script setup lang="ts">
import { ref } from 'vue'
import { ShadowEditor } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const shadow = ref('0px 4px 12px 0px rgba(0, 0, 0, 0.15), inset 0px 1px 0px 0px #ffffff')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A layer each: add one, or open one to edit">
      <ShadowEditor v-model="shadow" :swatches="['#000000', 'rgba(0, 0, 0, 0.15)', '#2563eb', '#ffffff']" class="shadow-demo-editor" />
    </SpecimenRow>
    <SpecimenRow label="What it draws">
      <div class="shadow-demo-result">
        <div class="shadow-demo-card" :style="{ boxShadow: shadow }" />
        <code class="shadow-demo-css">box-shadow: {{ shadow }}</code>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.shadow-demo-result {
  display: grid;
  gap: 0.75rem;
  width: 18rem;
  max-width: 100%;
}
.shadow-demo-editor {
  width: 18rem;
  max-width: 100%;
}
.shadow-demo-card {
  height: 5rem;
  border-radius: 0.75rem;
  background: var(--editor-surface);
}
.shadow-demo-css {
  font-size: 0.6875rem;
  word-break: break-all;
  color: var(--editor-text-muted);
}
</style>
