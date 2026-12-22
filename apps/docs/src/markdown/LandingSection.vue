<script setup lang="ts">
import { DashboardPageHeader } from '@curlytail/pegboard'

defineProps<{ eyebrow: string; title: string; description?: string }>()
</script>

<template>
  <section class="landing-section">
    <div>
      <p class="landing-section-eyebrow">{{ eyebrow }}</p>
      <DashboardPageHeader as="h2" :title="title" :description="description" />
    </div>
    <slot />
  </section>
</template>

<style scoped>
.landing-section {
  display: grid;
  gap: 1.5rem;
  max-width: 72rem;
  margin-inline: auto;
  padding-block: 2rem;
}

.landing-section-eyebrow {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--editor-primary);
}
</style>
