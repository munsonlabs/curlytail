<script setup lang="ts">
import { iconBlock } from '@curlytail/core/icon'

defineOptions({ name: 'ExampleFooterLabels' })
defineProps<{ locked: boolean; lockedLabel: string; author: string; date: string; section: string; readTime: string }>()

const Icon = iconBlock.component
</script>

<template>
  <div class="footer-labels">
    <Icon v-if="locked" class="footer-labels-lock" name="lock" :label="lockedLabel" size="13px" />
    <span v-if="author" class="footer-labels-label">{{ author }}</span>
    <span v-if="date" class="footer-labels-label">{{ date }}</span>
    <span v-if="section" class="footer-labels-label">{{ section }}</span>
    <span v-if="readTime" class="footer-labels-label">{{ readTime }}</span>
  </div>
</template>

<style scoped>
/* Short of room, the labels give way, never running under the buttons. */
.footer-labels {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  overflow: hidden;
}

.footer-labels-label {
  line-height: 28px;
  white-space: nowrap;
}
</style>
