<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Link',
  container: false,
  clickable: true,
  control: true,
  props: {
    text: { type: 'string', default: 'Read more', accepts: ['string', 'number'] },
    href: { type: 'string', default: '', accepts: ['string'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps, isBlank, safeAddress, toText } from './shared'

defineOptions({ name: 'CurlytailLink' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <a v-if="!isBlank(props.text)" class="w-link" :href="safeAddress(props.href)">{{ toText(props.text) }}</a>
</template>

<style>
.w-link {
  color: var(--w-link, #2e9460);
  text-decoration: none;
}

.w-link:hover {
  text-decoration: underline;
}
</style>
