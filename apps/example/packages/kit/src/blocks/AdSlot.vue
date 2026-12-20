<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'AdSlot',
  label: 'Ad slot',
  description: 'An ad slot the app’s ad service fills; an editor sees what it would hold',
  icon: 'i-lucide-megaphone',
  group: 'Ads',
  container: false,
  props: {
    unit: { type: 'string', default: '', accepts: ['string'] },
    sizes: { type: 'string', default: '300x250', accepts: ['string'] },
    sizesByWidth: { type: 'string', default: '', accepts: ['object'] },
    targeting: { type: 'string', default: '', accepts: ['object'] },
    refresh: { type: 'number', default: 0, accepts: ['number'] },
    ads: { type: 'string', default: '', accepts: ['object'] },
  },
} satisfies BlockSpec

// The ad service finds a slot's element by id, so every one drawn has its own.
let drawn = 0
</script>

<script setup lang="ts">
import type { AdService } from 'example-bridge'
import { computed, onMounted, ref } from 'vue'
import { parseSizes, reservedHeight, sizesFor, sizesLabel, type SizesByWidth } from './adSizes'
import { useShownWhenSeen } from './useShownWhenSeen'

defineOptions({ name: 'ExampleAdSlot' })
const props = defineProps<{
  unit?: string | null
  sizes?: string | null
  sizesByWidth?: SizesByWidth | string | null
  targeting?: Record<string, unknown> | string | null
  refresh?: number | null
  ads?: AdService | string | null
}>()

const id = `ad-slot-${++drawn}`
const element = ref<HTMLElement>()
const width = ref(0)
const empty = ref(false)
const filled = ref<number>()

const service = computed(() => (props.ads && typeof props.ads === 'object' ? props.ads : undefined))
const byWidth = computed(() => (props.sizesByWidth && typeof props.sizesByWidth === 'object' ? props.sizesByWidth : undefined))
const sizes = computed(() => (width.value ? sizesFor(width.value, props.sizes, byWidth.value) : parseSizes(props.sizes)))
const height = computed(() => (empty.value ? undefined : (filled.value ?? reservedHeight(sizes.value))))
const label = computed(() => [props.unit || 'No ad unit', sizesLabel(sizes.value)].filter(Boolean).join(' · '))

// Measured first, so it asks for the sizes that fit.
onMounted(() => (width.value = element.value?.offsetWidth ?? 0))

useShownWhenSeen(
  element,
  () => service.value,
  () => {
    if (!service.value || !element.value || !props.unit || !sizes.value.length) return undefined
    return service.value.show(element.value, {
      unit: props.unit,
      sizes: sizes.value,
      targeting: props.targeting && typeof props.targeting === 'object' ? props.targeting : {},
      refresh: props.refresh ?? 0,
      onRender: (result) => {
        empty.value = result.empty
        filled.value = result.height
      },
    })
  },
)
</script>

<template>
  <div :id="id" ref="element" class="ad-slot" :style="{ minHeight: height ? `${height}px` : undefined }" aria-label="Advert">
    <span v-if="!service" class="ad-slot-placeholder">Ad · {{ label }}</span>
  </div>
</template>

<style scoped>
.ad-slot {
  display: flex;
  align-items: center;
  justify-content: center;
}

.ad-slot-placeholder {
  display: flex;
  flex: 1;
  align-items: center;
  align-self: stretch;
  justify-content: center;
  padding: var(--w-space-3);
  border: 1px dashed var(--w-border);
  border-radius: var(--w-radius-md);
  color: var(--w-muted);
  font-size: var(--w-caption-size);
  text-align: center;
}
</style>
