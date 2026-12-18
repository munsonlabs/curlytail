<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Icon',
  container: false,
  clickable: true,
  props: {
    name: { type: 'string', format: 'icon', default: 'star', accepts: ['string'] },
    label: { type: 'string', default: '', accepts: ['string'] },
    size: { type: 'string', default: '1.25em' },
    color: { type: 'string', default: 'currentColor' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useRenderer } from '../../render/renderer'
import { blockProps, toText } from '../builtin/shared'
import { iconLibraryFor } from './iconLibrary'

defineOptions({ name: 'CurlytailIcon' })
const props = defineProps(blockProps(spec))

const { kit } = useRenderer()
const library = computed(() => iconLibraryFor(kit()))
const label = computed(() => toText(props.label))
</script>

<!-- The span keeps the node's attributes, so it can be picked before its SVG arrives. -->
<template>
  <span
    v-if="toText(props.name)"
    class="w-icon"
    :style="{ fontSize: toText(props.size), color: toText(props.color) }"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  >
    <Sigil :name="toText(props.name)" :library="library" />
  </span>
</template>

<style>
.w-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  align-self: center;
  min-width: 1em;
  min-height: 1em;
  line-height: 1;
}

.w-icon svg {
  width: 1em;
  height: 1em;
}
</style>
