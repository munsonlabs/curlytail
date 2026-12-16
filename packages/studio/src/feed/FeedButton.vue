<script setup lang="ts">
import { BaseButton, BaseTooltip } from '@curlytail/pegboard'
import type { Phone } from '@curlytail/editor/host'
import FeedPreview from './FeedPreview.vue'

defineProps<{ phone: Phone; folded?: boolean }>()
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <!-- Only on focus from the keyboard: not on focus put back by closing the panel after a click. -->
  <BaseTooltip v-if="!folded" :text="`${phone.label}, on a phone`" ignore-non-keyboard-focus>
    <BaseButton :icon="phone.icon" size="sm" color="neutral" variant="ghost" :aria-label="`${phone.label}, on a phone`" @click="open = true" />
  </BaseTooltip>
  <FeedPreview v-model:open="open" :phone="phone" />
</template>
