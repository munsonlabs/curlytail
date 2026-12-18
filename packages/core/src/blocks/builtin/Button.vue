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
    // Null till it's set or bound: only a button that toggles says whether it's pressed.
    active: { type: 'boolean', default: null, accepts: ['boolean'] },
    activeLabel: { type: 'string', default: '', accepts: ['string'] },
    icon: { type: 'string', format: 'icon', default: '', accepts: ['string'] },
    activeIcon: { type: 'string', format: 'icon', default: '', accepts: ['string'] },
    iconPosition: { type: 'enum', options: ['start', 'end'], default: 'start' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useRenderer } from '../../render/renderer'
import { blockProps, toText } from './shared'

defineOptions({ name: 'CurlytailButton' })
const props = defineProps(blockProps(spec))

const { kit } = useRenderer()
const active = computed(() => !!props.active)
const label = computed(() => toText((active.value && props.activeLabel) || props.label))
const iconName = computed(() => toText((active.value && props.activeIcon) || props.icon))
// Drawn by the kit's Icon block, so sigil stays in `@curlytail/core/icon`: a kit without it has buttons of words alone.
const Icon = computed(() => (iconName.value ? kit().blocks.Icon?.component : undefined))
</script>

<template>
  <button
    type="button"
    class="w-button"
    :class="[`is-${toText(props.variant)}`, { 'is-active': active, 'is-icon-end': props.iconPosition === 'end' }]"
    :aria-pressed="typeof props.active === 'boolean' ? props.active : undefined"
  >
    <component :is="Icon" v-if="Icon" :name="iconName" size="var(--w-button-icon-size)" />
    {{ label }}
  </button>
</template>

<style>
.w-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--w-button-icon-gap);
  padding: var(--w-button-padding);
  border: 1px solid var(--w-accent);
  border-radius: var(--w-button-radius);
  font: inherit;
  cursor: pointer;
}

/* Reversed rather than reordered, so a screen reader still reads the label. */
.w-button.is-icon-end {
  flex-direction: row-reverse;
}

.w-button.is-solid {
  background: var(--w-accent);
  color: var(--w-accent-contrast);
}

.w-button.is-outline {
  background: transparent;
  color: var(--w-accent);
}

.w-button.is-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--w-accent);
}

.w-button.is-outline.is-active,
.w-button.is-ghost.is-active {
  background: var(--w-accent);
  color: var(--w-accent-contrast);
}
</style>
