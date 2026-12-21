<script setup lang="ts">
import { PromptField, PromptStarters } from '@curlytail/pegboard'

// An ask box's shape while its module's code comes in, so nothing moves when it arrives: pegboard's box to ask in and
// `starters` things to start from as each stands in while it loads, laid out as the ask boxes are.
defineProps<{ starters: number }>()
</script>

<template>
  <div class="ask-skeleton">
    <PromptField loading />
    <PromptStarters loading :columns="starters" />
  </div>
</template>

<style scoped>
.ask-skeleton {
  display: flex;
  width: 100%;
  max-width: 40rem;
  flex-direction: column;
  gap: 1.25rem;
  margin-inline: auto;
}
</style>
