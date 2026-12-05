<script setup lang="ts">
const GRADIENT = 'linear-gradient(135deg, #2563eb 0%, #14b8a6 50%, #f59e0b 100%)'
</script>

<template>
  <div class="gradient-preview-card" :style="{ background: GRADIENT }" />
  <code class="gradient-preview-css">linear-gradient(135deg, …)</code>
</template>

<style scoped>
.gradient-preview-card {
  width: 18rem;
  height: 7rem;
  flex: none;
  border-radius: 0.75rem;
}
.gradient-preview-css {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
