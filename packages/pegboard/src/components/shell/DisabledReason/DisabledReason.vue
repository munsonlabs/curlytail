<script setup lang="ts">
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import type { DisabledReasonProps } from './scripts/DisabledReason.types'

defineProps<DisabledReasonProps>()
defineSlots<{ default?: (props: { off: boolean }) => unknown }>()
</script>

<template>
  <BaseTooltip v-if="reason" :text="reason">
    <span class="disabled-reason" tabindex="0" :aria-description="reason">
      <slot :off="true" />
    </span>
  </BaseTooltip>
  <slot v-else :off="false" />
</template>

<style scoped src="./styles/DisabledReason.css"></style>
