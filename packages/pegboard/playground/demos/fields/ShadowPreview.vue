<template>
  <div class="shadow-preview">
    <div class="shadow-preview-card" />
    <code class="shadow-preview-css">0 4px 12px rgba(0, 0, 0, 0.15)</code>
  </div>
</template>

<style scoped>
.shadow-preview {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
}
.shadow-preview-card {
  width: 16rem;
  height: 7rem;
  border-radius: 0.75rem;
  background: var(--editor-surface);
  box-shadow:
    0 4px 12px rgb(0 0 0 / 0.15),
    0 1px 2px rgb(0 0 0 / 0.1),
    0 0 0 1px var(--editor-border);
}
.shadow-preview-css {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
