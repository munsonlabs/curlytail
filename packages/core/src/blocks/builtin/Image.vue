<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Image',
  container: false,
  clickable: true,
  props: {
    src: { type: 'string', default: '', accepts: ['string'] },
    alt: { type: 'string', default: '', accepts: ['string'] },
    ratio: { type: 'enum', options: ['16/9', '4/3', '1/1', '3/4', 'auto'], default: '16/9' },
    fit: { type: 'enum', options: ['cover', 'contain'], default: 'cover' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { useRenderer } from '../../render/renderer'
import { blockProps, isBlank, safeAddress, toText } from './shared'

defineOptions({ name: 'CurlytailImage' })
const props = defineProps(blockProps(spec))
const { eager } = useRenderer()
</script>

<template>
  <div v-if="!isBlank(props.src)" class="w-image" :style="{ aspectRatio: props.ratio === 'auto' ? undefined : toText(props.ratio) }">
    <img
      :src="safeAddress(props.src, ['http', 'https'])"
      :alt="toText(props.alt)"
      :loading="eager() ? 'eager' : 'lazy'"
      :fetchpriority="eager() ? 'high' : undefined"
      decoding="async"
      :style="{ objectFit: props.fit }"
    />
  </div>
</template>

<style>
.w-image {
  position: relative;
  overflow: hidden;
  border-radius: var(--w-image-radius);
  background: var(--w-image-bg);
}

.w-image img {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
