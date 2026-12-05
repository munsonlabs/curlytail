<script setup lang="ts">
import { StepSlider } from '@munsonlabs/pegboard'
</script>

<template>
  <StepSlider model-value="1rem" :steps="['0', '0.25rem', '0.5rem', '1rem', '1.5rem', '2rem']" label="Gap" class="editor-fields steps-preview" />
</template>

<style scoped>
.steps-preview {
  width: 20rem;
}
</style>
