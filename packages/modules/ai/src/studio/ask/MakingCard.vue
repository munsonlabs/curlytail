<script setup lang="ts">
import { useHost } from '@curlytail/editor/host'
import { BaseSkeleton, PreviewCard } from '@curlytail/pegboard'
import { aiOf } from '../service'

// At the end of the overview's cards: one standing in for the widgets the library's ask box is making, till they land
// or the ask stops or fails.
defineProps<{ library: string }>()
const ai = aiOf(useHost())
</script>

<template>
  <PreviewCard v-if="ai.makingWidgetsIn.has(library)" title="Making a widget…" plain aria-busy="true" class="making-card">
    <template #stage>
      <div class="making-card-stage" aria-hidden="true">
        <BaseSkeleton class="making-card-title" />
        <BaseSkeleton class="making-card-line" />
        <BaseSkeleton class="making-card-line making-card-line-short" />
      </div>
    </template>
  </PreviewCard>
</template>

<style scoped>
.making-card-stage {
  display: grid;
  height: 100%;
  align-content: center;
  gap: 0.625rem;
  padding: 1.5rem;
}
.making-card-title {
  width: 60%;
  height: 1rem;
}
.making-card-line {
  height: 0.625rem;
}
.making-card-line-short {
  width: 40%;
}
</style>
