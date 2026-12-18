<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Avatar',
  container: false,
  clickable: true,
  props: {
    src: { type: 'string', default: '', accepts: ['string'] },
    name: { type: 'string', default: '', accepts: ['string'] },
    size: { type: 'enum', options: ['sm', 'md', 'lg'], default: 'md' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useRenderer } from '../../render/renderer'
import { blockProps, safeAddress, toText } from './shared'

defineOptions({ name: 'CurlytailAvatar' })
const props = defineProps(blockProps(spec))
const { eager } = useRenderer()

const src = computed(() => safeAddress(props.src, ['http', 'https']))
const name = computed(() => toText(props.name).trim())
const initials = computed(() =>
  name.value
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join(''),
)
const size = computed(() => (props.size === 'sm' || props.size === 'lg' ? props.size : 'md'))
</script>

<template>
  <span v-if="src || name" class="w-avatar" :class="`is-${size}`" role="img" :aria-label="name || undefined">
    <img v-if="src" :src="src" alt="" :loading="eager() ? 'eager' : 'lazy'" :fetchpriority="eager() ? 'high' : undefined" decoding="async" />
    <template v-else>{{ initials }}</template>
  </span>
</template>

<style>
.w-avatar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  overflow: hidden;
  border-radius: var(--w-radius-full);
  background: var(--w-surface);
  color: var(--w-muted);
  font-weight: var(--w-weight-bold);
}

.w-avatar.is-sm {
  width: var(--w-avatar-sm);
  height: var(--w-avatar-sm);
  font-size: var(--w-text-xs);
}

.w-avatar.is-md {
  width: var(--w-avatar-md);
  height: var(--w-avatar-md);
  font-size: var(--w-text-sm);
}

.w-avatar.is-lg {
  width: var(--w-avatar-lg);
  height: var(--w-avatar-lg);
  font-size: var(--w-text-md);
}

.w-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
