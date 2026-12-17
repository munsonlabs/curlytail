<script setup lang="ts">
import BaseBadge from '../../base/BaseBadge/BaseBadge.vue'
import StatusDot from '../StatusDot/StatusDot.vue'
import type { StatusRowProps } from './scripts/StatusRow.types'

withDefaults(defineProps<StatusRowProps>(), { color: 'neutral', as: 'div' })
const slots = defineSlots<{ note?: () => unknown; actions?: () => unknown }>()
</script>

<template>
  <component :is="as" data-slot="root" :class="['status-row', ui?.root]">
    <StatusDot :color="color" data-slot="dot" :class="['status-row-dot', ui?.dot]" />
    <div data-slot="body" :class="['status-row-body', ui?.body]">
      <span data-slot="title" :class="['status-row-title', ui?.title]">
        {{ title }}
        <BaseBadge v-if="badge" :label="badge" size="sm" color="neutral" variant="subtle" data-slot="badge" :class="ui?.badge" />
      </span>
      <code v-if="detail" data-slot="detail" :class="['status-row-detail', ui?.detail]" :title="detail">{{ detail }}</code>
      <span v-if="note || slots.note" data-slot="note" :class="['status-row-note', ui?.note]"><slot name="note">{{ note }}</slot></span>
      <span v-if="error" data-slot="error" :class="['status-row-error', ui?.error]">{{ error }}</span>
    </div>
    <div v-if="slots.actions" data-slot="actions" :class="['status-row-actions', ui?.actions]"><slot name="actions" /></div>
  </component>
</template>

<style scoped src="./styles/StatusRow.css"></style>
