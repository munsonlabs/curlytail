<script setup lang="ts">
import { ref } from 'vue'
import { GradientEditor } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const gradient = ref('linear-gradient(135deg, #2563eb 0%, #14b8a6 50%, #f59e0b 100%)')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Drag a stop, or click the bar to add one">
      <GradientEditor
        v-model="gradient"
        :swatches="['#2563eb', '#14b8a6', '#f59e0b', '#e11d48', '#ffffff', '#000000']"
        class="gradient-demo-editor"
      />
    </SpecimenRow>
    <SpecimenRow label="What it draws">
      <div class="gradient-demo-result">
        <div class="gradient-demo-card" :style="{ background: gradient }" />
        <code class="gradient-demo-css">background: {{ gradient }}</code>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.gradient-demo-result {
  display: grid;
  gap: 0.75rem;
  width: 18rem;
  max-width: 100%;
}
.gradient-demo-editor {
  width: 18rem;
  max-width: 100%;
}
.gradient-demo-card {
  height: 5rem;
  border-radius: 0.75rem;
}
.gradient-demo-css {
  font-size: 0.6875rem;
  word-break: break-all;
  color: var(--editor-text-muted);
}
</style>
