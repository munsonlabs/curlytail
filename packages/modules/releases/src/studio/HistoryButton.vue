<script setup lang="ts">
import { BaseButton, BaseTooltip } from '@curlytail/pegboard'

// Folded into the ⋯ menu, it's the menu's History instead.
defineProps<{ folded?: boolean }>()
defineEmits<{ open: [] }>()
</script>

<template>
  <BaseTooltip v-if="!folded" text="History: its published versions">
    <BaseButton icon="i-lucide-history" color="neutral" variant="ghost" aria-label="History" @click="$emit('open')" />
  </BaseTooltip>
</template>
