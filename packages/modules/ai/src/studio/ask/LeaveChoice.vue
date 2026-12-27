<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseModal } from '@curlytail/pegboard'

type Choice = 'keep' | 'discard' | 'stay'

// Leaving a page with an answer waiting: kept, discarded or stayed with, as each asker's `leave` is told.
const props = defineProps<{ asks: readonly { leaving?: unknown; keeping: boolean; leave(choice: Choice): unknown }[] }>()
const asked = computed(() => props.asks.find((each) => each.leaving))
const open = computed({
  get: () => !!asked.value,
  set: (shown) => shown || void asked.value?.leave('stay'),
})
</script>

<template>
  <BaseModal v-model:open="open" title="Keep what the AI made?" description="It isn’t kept yet: keep it, or discard it, before you go.">
    <template #footer>
      <div class="leave-choice">
        <BaseButton label="Stay" color="neutral" variant="ghost" @click="asked?.leave('stay')" />
        <BaseButton label="Discard and leave" color="neutral" variant="soft" :disabled="asked?.keeping" @click="asked?.leave('discard')" />
        <BaseButton label="Keep and leave" icon="i-lucide-check" :loading="asked?.keeping" @click="asked?.leave('keep')" />
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.leave-choice {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
