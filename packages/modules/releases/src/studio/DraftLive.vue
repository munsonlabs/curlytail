<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseTooltip, StatusDot } from '@curlytail/pegboard'
import { liveStatus } from './live'
import type { ReleasesService } from './service'
import WidgetHistory from './WidgetHistory.vue'

// On a widget's card on the overview: whether it's live as drafted, and its published versions to put one back.
const props = defineProps<{ library: string; definition: Definition }>()
const emit = defineEmits<{ 'update:drafts': [widgets: Definition[]] }>()
const releases = useHost().service<ReleasesService>('releases')!
// Read by the overview's pills, once for every card.
const live = releases.useLive(props.library)
const status = computed(() => (live.release ? liveStatus(live.widgets, props.definition) : undefined))
const historyOpen = ref(false)
</script>

<template>
  <span v-if="status" class="draft-live"><StatusDot :color="status.color" :halo="status.color === 'success'" />{{ status.label }}</span>
  <BaseTooltip text="Its versions">
    <BaseButton icon="i-lucide-history" size="xs" color="neutral" variant="ghost" aria-label="Its versions" @click="historyOpen = true" />
  </BaseTooltip>
  <WidgetHistory
    v-model:open="historyOpen"
    :client="releases.clientFor(library)"
    :library="library"
    :definition="definition"
    @rolled-back="(widgets) => emit('update:drafts', widgets)"
  />
</template>

<style scoped>
.draft-live {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-inline-end: 0.25rem;
  color: var(--editor-text-muted);
  font-size: 0.75rem;
}
</style>
