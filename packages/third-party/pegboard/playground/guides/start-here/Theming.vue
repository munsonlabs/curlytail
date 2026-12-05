<script setup lang="ts">
import { ref } from 'vue'
import { BaseBadge, BaseButton, BaseSwitch } from '@munsonlabs/pegboard'

const published = ref(true)
</script>

<template>
  <div class="theming">
    <div class="theming-column">
      <BaseBadge label="Pegboard’s" color="primary" variant="soft" />
      <BaseButton label="Publish" color="primary" />
      <BaseSwitch v-model="published" label="Published" />
    </div>
    <div class="theming-column brand">
      <BaseBadge label="Yours" color="primary" variant="soft" />
      <BaseButton label="Publish" color="primary" />
      <BaseSwitch v-model="published" label="Published" />
    </div>
  </div>
</template>

<style scoped>
.theming {
  display: flex;
  gap: 2.5rem;
}
.theming-column {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
}

/* Your own look: a purple instead of blue, and rounder corners. In an app, set them on `.editor-app`, BaseApp's root. */
.brand {
  --editor-primary: oklch(0.5 0.2 300);
  --editor-primary-soft: oklch(0.5 0.2 300 / 0.1);
  --editor-radius-base: 0.5rem;
}
/* Each scheme sets its colours again, so set yours for the dark one too. */
.dark .brand {
  --editor-primary: oklch(0.78 0.13 300);
  --editor-primary-soft: oklch(0.78 0.13 300 / 0.15);
}
</style>
