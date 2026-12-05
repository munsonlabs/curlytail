<script setup lang="ts">
import { NumberField } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="number-field-preview">
    <NumberField model-value="240px" label="W" name="Width" :units="['px', 'rem', '%']" />
    <NumberField model-value="50%" label="H" name="Height" :units="['px', 'rem', '%']" />
    <NumberField model-value="0deg" label="↻" name="Rotation" :units="['deg']" />
    <NumberField :model-value="1" label="Opacity" />
  </div>
</template>

<style scoped>
.number-field-preview {
  display: grid;
  grid-template-columns: repeat(2, 9rem);
  gap: 0.375rem;
}
</style>
