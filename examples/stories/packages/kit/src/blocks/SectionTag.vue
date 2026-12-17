<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'SectionTag',
  label: 'Section tag',
  icon: 'i-lucide-tag',
  group: 'Stories',
  container: false,
  props: {
    section: { type: 'string', default: 'News', accepts: ['string'] },
    breaking: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'StoriesSectionTag' })
defineProps<{ section?: string | null; breaking?: boolean | null }>()
</script>

<template>
  <span v-if="section" class="section-tag" :class="{ 'is-breaking': breaking }">{{ section }}</span>
</template>

<style scoped>
.section-tag {
  display: inline-flex;
  align-items: center;
  gap: var(--w-space-1);
  align-self: flex-start;
  padding: 2px var(--w-space-2);
  border-radius: var(--w-radius-full);
  background: var(--w-bg);
  box-shadow: inset 0 0 0 1px var(--w-border);
  color: var(--w-muted);
  font-size: var(--w-text-xs);
  font-weight: var(--w-weight-bold);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.section-tag.is-breaking {
  background: var(--w-alert);
  box-shadow: none;
  color: var(--w-alert-contrast);
}

.section-tag.is-breaking::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: var(--w-radius-full);
  background: currentColor;
}
</style>
