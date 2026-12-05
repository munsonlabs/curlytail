<script setup lang="ts">
import { ref } from 'vue'
import { FontPicker } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const FONTS = [
  { name: 'System', stack: 'system-ui, sans-serif' },
  { name: 'Serif', stack: 'Georgia, "Times New Roman", serif' },
  { name: 'Mono', stack: 'ui-monospace, Menlo, monospace' },
  'Helvetica',
  'Arial',
  'Verdana',
  'Trebuchet MS',
  'Georgia',
  'Palatino',
  'Courier New',
  'Comic Sans MS',
  'Impact',
]
const font = ref('system-ui, sans-serif')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A theme’s fonts first, then the system’s">
      <FontPicker v-model="font" :fonts="FONTS" class="font-demo-picker" />
    </SpecimenRow>
    <SpecimenRow label="What it sets">
      <div class="font-demo-result">
        <p class="font-demo-sample" :style="{ fontFamily: font }">The quick brown fox jumps over the lazy dog.</p>
        <code class="font-demo-css">font-family: {{ font }}</code>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.font-demo-result {
  display: grid;
  gap: 0.75rem;
  width: 18rem;
  max-width: 100%;
}
.font-demo-picker {
  width: 18rem;
  max-width: 100%;
}
.font-demo-sample {
  font-size: 1.125rem;
}
.font-demo-css {
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}
</style>
