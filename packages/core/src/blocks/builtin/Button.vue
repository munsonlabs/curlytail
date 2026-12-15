<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Button',
  container: false,
  clickable: true,
  control: true,
  props: {
    label: { type: 'string', default: 'Button', accepts: ['string', 'number'] },
    variant: { type: 'enum', options: ['solid', 'outline', 'ghost'], default: 'solid' },
    active: { type: 'boolean', default: false, accepts: ['boolean'] },
    activeLabel: { type: 'string', default: '', accepts: ['string'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, toText } from './shared'

defineOptions({ name: 'CurlytailButton' })
const props = defineProps(blockProps(spec))

const active = computed(() => !!props.active)
const label = computed(() => toText((active.value && props.activeLabel) || props.label))
</script>

<template>
  <button type="button" class="w-button" :class="[`is-${toText(props.variant)}`, { 'is-active': active }]" :aria-pressed="active">
    {{ label }}
  </button>
</template>

<style>
.w-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--w-button-padding, 6px 14px);
  border: 1px solid var(--w-accent, #2e9460);
  border-radius: var(--w-button-radius, 999px);
  font: inherit;
  cursor: pointer;
}

.w-button.is-solid {
  background: var(--w-accent, #2e9460);
  color: var(--w-accent-contrast, #fff);
}

.w-button.is-outline {
  background: transparent;
  color: var(--w-accent, #2e9460);
}

.w-button.is-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--w-accent, #2e9460);
}

.w-button.is-outline.is-active,
.w-button.is-ghost.is-active {
  background: var(--w-accent, #2e9460);
  color: var(--w-accent-contrast, #fff);
}
</style>
