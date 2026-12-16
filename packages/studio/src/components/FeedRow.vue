<script setup lang="ts">
import { ref, watch } from 'vue'
import { BaseBadge, BaseButton, BaseFormField, BaseInput } from '@curlytail/pegboard'
import type { LoadedFeed } from '@curlytail/editor/host'

const props = withDefaults(defineProps<{ feed: { url: string; label: string }; loaded?: LoadedFeed; removable?: boolean }>(), {
  loaded: undefined,
  removable: true,
})
const emit = defineEmits<{ change: [feed: { url: string; label: string }]; remove: [] }>()

const url = ref(props.feed.url)
const label = ref(props.feed.label)
watch([url, label], () => emit('change', { url: url.value, label: label.value }))
</script>

<template>
  <BaseFormField :error="loaded?.error">
    <div class="feed-row">
      <BaseInput v-model="label" placeholder="Label (Home, Sport)" size="sm" class="feed-row-label" aria-label="The feed’s label" />
      <BaseInput
        v-model="url"
        type="url"
        placeholder="https://api.example.com/items"
        icon="i-lucide-globe"
        size="sm"
        class="feed-row-url"
        aria-label="The feed’s address"
      />
      <BaseBadge
        v-if="loaded?.list && !loaded.error"
        color="neutral"
        variant="subtle"
        :label="`${loaded.list.length} ${loaded.list.length === 1 ? 'story' : 'stories'}`"
      />
      <BaseButton
        v-if="removable"
        icon="i-lucide-x"
        size="sm"
        color="neutral"
        variant="ghost"
        aria-label="Take this feed away"
        @click="emit('remove')"
      />
    </div>
  </BaseFormField>
</template>

<style scoped>
.feed-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.feed-row-label {
  flex: 0 0 9rem;
}
.feed-row-url {
  flex: 1 1 auto;
  min-width: 0;
}
</style>
