<script lang="ts">
import type { BlockSpec } from '../../types'
import { ICON_STATE_PROPS } from './iconState'

export const spec = {
  type: 'Icon',
  container: false,
  clickable: true,
  props: {
    name: { type: 'string', format: 'icon', default: 'star', accepts: ['string'] },
    label: { type: 'string', default: '', accepts: ['string'] },
    size: { type: 'string', default: '1.25em' },
    color: { type: 'string', default: 'currentColor' },
    ...ICON_STATE_PROPS,
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { Sigil } from '@munsonlabs/sigil/vue'
import { blockProps, toText } from '../builtin/shared'
import { useIconState } from './iconState'

defineOptions({ name: 'CurlytailIcon' })
const props = defineProps(blockProps(spec))
const { library, name, label, fill } = useIconState(props)
</script>

<!-- The span keeps the node's attributes, so it can be picked before its SVG arrives. -->
<template>
  <span
    v-if="name"
    class="w-icon"
    :class="{ 'is-filled': fill }"
    :style="{ fontSize: toText(props.size), color: toText(props.color), fill }"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  >
    <Sigil :name="name" :library="library" />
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

.w-icon.is-filled svg {
  fill: inherit;
}
</style>
