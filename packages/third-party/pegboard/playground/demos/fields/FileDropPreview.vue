<script setup lang="ts">
import { FileDrop } from '@munsonlabs/pegboard'
</script>

<template>
  <FileDrop accept="image/*" label="Drop images here, or" class="file-drop-preview" />
  <FileDrop busy class="file-drop-preview" />
</template>

<style scoped>
.file-drop-preview {
  width: 20rem;
}
</style>
