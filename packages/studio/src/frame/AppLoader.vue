<script setup lang="ts">
import { BaseEmpty } from '@curlytail/pegboard'
import { AppMark } from '@curlytail/editor'

withDefaults(defineProps<{ label?: string }>(), { label: 'Fetching the studio…' })
</script>

<template>
  <div class="app-loader" role="status" aria-live="polite">
    <BaseEmpty variant="none" :description="label">
      <template #leading><AppMark class="app-loader-mark" /></template>
    </BaseEmpty>
  </div>
</template>

<style scoped>
.app-loader {
  display: grid;
  height: var(--editor-app-height);
  place-items: center;
  background: var(--editor-page);
  /* Held back a moment, so a quick load never shows it. */
  animation: app-loader-in 0.25s ease 0.15s both;
}
@keyframes app-loader-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .app-loader {
    animation-duration: 0s;
  }
}
.app-loader-mark {
  width: 3.25rem;
  color: var(--editor-text);
}
</style>
