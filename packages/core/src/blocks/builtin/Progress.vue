<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Progress',
  container: false,
  props: {
    value: { type: 'number', default: 0, accepts: ['number'] },
    max: { type: 'number', default: 100 },
    tone: { type: 'enum', options: ['accent', 'success', 'alert'], default: 'accent' },
    label: { type: 'string', default: '', accepts: ['string', 'number'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, clamp, isBlank, toText } from './shared'

defineOptions({ name: 'CurlytailProgress' })
const props = defineProps(blockProps(spec))

const max = computed(() => (Number(props.max) > 0 ? Number(props.max) : 100))
const value = computed(() => clamp(Number(props.value) || 0, 0, max.value))
const tone = computed(() => (props.tone === 'success' || props.tone === 'alert' ? props.tone : 'accent'))
</script>

<template>
  <div class="w-progress" :class="`is-${tone}`">
    <span v-if="!isBlank(props.label)" class="w-progress-label" v-text="toText(props.label)" />
    <div
      class="w-progress-track"
      role="progressbar"
      :aria-label="isBlank(props.label) ? undefined : toText(props.label)"
      :aria-valuenow="value"
      aria-valuemin="0"
      :aria-valuemax="max"
    >
      <div class="w-progress-bar" :style="{ width: `${(value / max) * 100}%` }" />
    </div>
  </div>
</template>

<style>
.w-progress {
  display: flex;
  flex-direction: column;
  gap: var(--w-space-1);
}

.w-progress-label {
  color: var(--w-muted);
  font-size: var(--w-caption-size);
}

.w-progress-track {
  height: var(--w-progress-height);
  overflow: hidden;
  border-radius: var(--w-radius-full);
  background: var(--w-surface);
}

.w-progress-bar {
  height: 100%;
  border-radius: inherit;
  background: var(--w-accent);
}

.w-progress.is-success .w-progress-bar {
  background: var(--w-success);
}

.w-progress.is-alert .w-progress-bar {
  background: var(--w-alert);
}

@media (prefers-reduced-motion: no-preference) {
  .w-progress-bar {
    transition: width 0.3s;
  }
}
</style>
