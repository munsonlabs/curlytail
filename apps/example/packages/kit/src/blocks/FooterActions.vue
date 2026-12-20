<script setup lang="ts">
import { iconButtonBlock } from '@curlytail/core/icon'

defineOptions({ name: 'ExampleFooterActions' })
defineProps<{ share: boolean; save: boolean; saved: boolean; shareLabel: string; saveLabel: string; savedLabel: string }>()
const emit = defineEmits<{ share: [tap: MouseEvent]; save: [tap: MouseEvent] }>()

const IconButton = iconButtonBlock.component
</script>

<template>
  <div class="footer-actions">
    <slot />
    <IconButton v-if="share" class="footer-actions-share" name="share" :label="shareLabel" @click="emit('share', $event)" />
    <IconButton
      v-if="save"
      class="footer-actions-save"
      name="bookmark"
      :label="saveLabel"
      :active-label="savedLabel"
      active-fill="currentColor"
      :active="saved"
      @click="emit('save', $event)"
    />
  </div>
</template>

<style scoped>
.footer-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 0 5px;
}
</style>
