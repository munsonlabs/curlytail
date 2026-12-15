<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Divider',
  container: false,
  props: {},
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'CurlytailDivider' })
</script>

<template>
  <hr class="w-divider" />
</template>

<style>
.w-divider {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid var(--w-border, #e5e7eb);
}
</style>
