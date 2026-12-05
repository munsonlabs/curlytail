<script setup lang="ts">
import { BaseApp, BaseButton } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseApp>
    <main class="app">
      <h1 class="app-title">My editor</h1>
      <p class="app-text">Everything inside BaseApp is drawn with pegboard’s look.</p>
      <BaseButton label="Save" icon="i-lucide-check" color="neutral" />
    </main>
  </BaseApp>
</template>

<style scoped>
.app {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
}
.app-title {
  font-size: 1.25rem;
  font-weight: 600;
}
.app-text {
  color: var(--editor-text-muted);
}
</style>
