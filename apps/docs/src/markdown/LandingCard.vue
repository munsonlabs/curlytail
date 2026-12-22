<script setup lang="ts">
import { Card } from '@curlytail/pegboard'

defineProps<{ title: string; description: string; icon: string; to?: string }>()
</script>

<template>
  <RouterLink v-if="to" :to="to" class="landing-card-link">
    <Card :title="title" :description="description" :icon="icon" color="primary" class="landing-card" />
  </RouterLink>
  <Card v-else :title="title" :description="description" :icon="icon" color="primary" class="landing-card" />
</template>

<style scoped>
.landing-card-link {
  display: grid;
  border-radius: var(--editor-radius-surface);
}

.landing-card-link:hover .landing-card {
  border-color: var(--editor-border-strong);
}
</style>
