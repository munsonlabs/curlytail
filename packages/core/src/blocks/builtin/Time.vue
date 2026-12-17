<script lang="ts">
import type { BlockSpec } from '../../types'
import { TIME_FORMATS } from './formatTime'

export const spec = {
  type: 'Time',
  container: false,
  clickable: true,
  props: {
    value: { type: 'string', default: '', accepts: ['string', 'number'] },
    format: { type: 'enum', options: [...TIME_FORMATS], default: 'relative' },
    timeZone: { type: 'string', default: '' },
    variant: { type: 'enum', options: ['title', 'subtitle', 'body', 'caption'], default: 'caption' },
    prefix: { type: 'string', default: '' },
    suffix: { type: 'string', default: '' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { formatTime, toDate } from './formatTime'
import { blockProps, toText } from './shared'

// Drawn as a Text of its variant is: it shares Text's `w-text` classes.
defineOptions({ name: 'CurlytailTime' })
const props = defineProps(blockProps(spec))

const formatted = computed(() => formatTime(props.value, toText(props.format), { timeZone: toText(props.timeZone) || undefined }))
const iso = computed(() => toDate(props.value)?.toISOString())
const content = computed(() => toText(props.prefix) + formatted.value + toText(props.suffix))
</script>

<template>
  <time v-if="formatted" class="w-text w-time" :class="`is-${toText(props.variant)}`" :datetime="iso" v-text="content" />
</template>

<style>
.w-time {
  display: block;
}
</style>
