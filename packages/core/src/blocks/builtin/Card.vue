<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Card',
  container: true,
  clickable: true,
  slots: { header: {}, media: {}, footer: {} },
  props: {
    gap: { type: 'string', default: 'var(--w-gap, 8px)' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps } from './shared'

defineOptions({ name: 'CurlytailCard' })
const props = defineProps(blockProps(spec))
const slots = defineSlots<{ default?(): unknown; header?(): unknown; media?(): unknown; footer?(): unknown }>()
</script>

<template>
  <div class="w-card">
    <div v-if="slots.media" class="w-card-media"><slot name="media" /></div>
    <div v-if="slots.header" class="w-card-header" :style="{ gap: props.gap }"><slot name="header" /></div>
    <div v-if="slots.default" class="w-card-body" :style="{ gap: props.gap }"><slot /></div>
    <div v-if="slots.footer" class="w-card-footer" :style="{ gap: props.gap }"><slot name="footer" /></div>
  </div>
</template>

<style>
.w-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: var(--w-card-border, 1px solid #e5e7eb);
  border-radius: var(--w-card-radius, 12px);
  background: var(--w-card-bg, transparent);
}

.w-card-media {
  display: flex;
  flex-direction: column;
}

.w-card-header,
.w-card-body,
.w-card-footer {
  display: flex;
  padding: var(--w-card-padding, 12px);
}

.w-card-header,
.w-card-footer {
  align-items: center;
  justify-content: space-between;
}

.w-card-body {
  flex: 1 1 auto;
  flex-direction: column;
}

/* After a header its padding is the room between them; after a picture, which has none, the body keeps its own. */
.w-card-header + .w-card-body {
  padding-top: 0;
}

.w-card-footer {
  border-top: 1px solid var(--w-border, #e5e7eb);
}
</style>
