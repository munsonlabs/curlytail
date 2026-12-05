<template>
  <ul class="font-preview">
    <li style="font-family: system-ui, sans-serif">System</li>
    <li style="font-family: Georgia, serif">Georgia</li>
    <li style="font-family: ui-monospace, Menlo, monospace">Mono</li>
    <li style="font-family: 'Trebuchet MS', sans-serif">Trebuchet MS</li>
  </ul>
</template>

<style scoped>
.font-preview {
  display: grid;
  gap: 0.5rem;
  width: 16rem;
  padding: 0.75rem 1rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
  font-size: 1.125rem;
  list-style: none;
}
</style>
