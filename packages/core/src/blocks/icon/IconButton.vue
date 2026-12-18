<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'IconButton',
  container: false,
  clickable: true,
  control: true,
  props: {
    name: { type: 'string', format: 'icon', default: 'star', accepts: ['string'] },
    label: { type: 'string', default: 'Button', accepts: ['string'] },
    active: { type: 'boolean', default: false, accepts: ['boolean'] },
    activeName: { type: 'string', format: 'icon', default: '', accepts: ['string'] },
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
import { computed } from 'vue'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useRenderer } from '../../render/renderer'
import { blockProps, toText } from '../builtin/shared'
import { iconLibraryFor } from './iconLibrary'

defineOptions({ name: 'CurlytailIconButton' })
const props = defineProps(blockProps(spec))

const { kit } = useRenderer()
const library = computed(() => iconLibraryFor(kit()))
const active = computed(() => !!props.active)
const name = computed(() => toText((active.value && props.activeName) || props.name))
</script>

<template>
  <button type="button" class="w-icon-button" :class="{ 'is-active': active }" :aria-label="toText(props.label)" :aria-pressed="active">
    <Sigil :name="name" :library="library" />
  </button>
</template>

<style>
.w-icon-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--w-icon-button-size);
  height: var(--w-icon-button-size);
  padding: 0;
  border: 1px solid var(--w-icon-button-ring);
  border-radius: var(--w-radius-full);
  background: transparent;
  color: var(--w-icon-button-color);
  font-size: var(--w-icon-button-icon-size);
  cursor: pointer;
}

.w-icon-button svg {
  width: 1em;
  height: 1em;
}

.w-icon-button.is-active {
  color: var(--w-accent);
}

.w-icon-button:focus-visible {
  outline: 2px solid var(--w-accent);
  outline-offset: 2px;
}
</style>
