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
import { computed, ref } from 'vue'
import { useRenderer } from '../../render/renderer'
import { useWidth } from '../../render/useWidth'
import { blockProps, isBlank, safeAddress, toText } from './shared'

defineOptions({ name: 'CurlytailImage' })
const props = defineProps(blockProps(spec))
const { eager, kit, data } = useRenderer()

const src = computed(() => safeAddress(props.src, ['http', 'https']))
const srcset = computed(() => (src.value && kit().srcsetFor?.(src.value, data.value)) || undefined)
const box = ref<HTMLElement>()
// Until it's measured, a picture with other sizes waits, so only the one that fits its drawn width loads.
const width = useWidth(box)
</script>

<template>
  <div v-if="!isBlank(props.src)" ref="box" class="w-image" :style="{ aspectRatio: props.ratio === 'auto' ? undefined : toText(props.ratio) }">
    <img
      v-if="!srcset || width != null"
      :src="src"
      :srcset="srcset"
      :sizes="srcset && `${width}px`"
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
