<script lang="ts">
import type { BlockSpec } from '../../types'
import { ICON_STATE_PROPS } from './iconState'

export const spec = {
  type: 'IconButton',
  container: false,
  clickable: true,
  control: true,
  props: {
    name: { type: 'string', format: 'icon', default: 'star', accepts: ['string'] },
    label: { type: 'string', default: 'Button', accepts: ['string'] },
    showLabel: { type: 'boolean', default: false },
    ...ICON_STATE_PROPS,
  },
  tokens: [
    { name: 'icon-button-size', default: '36px', description: 'An icon button’s tap target, across' },
    { name: 'icon-button-icon-size', default: '20px' },
    { name: 'icon-button-color', default: 'var(--w-text)' },
    { name: 'icon-button-ring', default: 'var(--w-border)', description: 'The ring around it: transparent for none' },
  ],
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { Sigil } from '@munsonlabs/sigil/vue'
import { blockProps } from '../builtin/shared'
import { useIconState } from './iconState'

defineOptions({ name: 'CurlytailIconButton' })
const props = defineProps(blockProps(spec))
const { active, library, name, label, fill } = useIconState(props)
</script>

<template>
  <button
    type="button"
    class="w-icon-button"
    :class="{ 'is-active': active, 'is-filled': fill }"
    :aria-label="label"
    :aria-pressed="typeof props.active === 'boolean' ? props.active : undefined"
    :style="{ fill }"
  >
    <span class="w-icon-button-ring"><Sigil :name="name" :library="library" /></span>
    <span v-if="props.showLabel">{{ label }}</span>
  </button>
</template>

<style>
.w-icon-button {
  display: inline-flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: var(--w-space-1);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--w-text);
  font: var(--w-weight-medium) var(--w-text-xs) / 1.2 var(--w-font);
  cursor: pointer;
}

.w-icon-button-ring {
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: var(--w-icon-button-size);
  height: var(--w-icon-button-size);
  border: 1px solid var(--w-icon-button-ring);
  border-radius: var(--w-radius-full);
  color: var(--w-icon-button-color);
  font-size: var(--w-icon-button-icon-size);
}

.w-icon-button svg {
  width: 1em;
  height: 1em;
}

.w-icon-button.is-active .w-icon-button-ring {
  color: var(--w-accent);
}

.w-icon-button.is-filled svg {
  fill: inherit;
}

.w-icon-button:focus-visible {
  outline: none;
}

.w-icon-button:focus-visible .w-icon-button-ring {
  outline: 2px solid var(--w-accent);
  outline-offset: 2px;
}
</style>
