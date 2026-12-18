<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'Ribbon',
  label: 'Ribbon',
  props: { text: { type: 'string', default: 'New', accepts: ['string'] } },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineProps<{ text?: string }>()
</script>

<template>
  <span class="ribbon">{{ text }}</span>
</template>

<style>
.ribbon {
  font-weight: 600;
}
</style>
