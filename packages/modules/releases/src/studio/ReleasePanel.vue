<script setup lang="ts">
import { computed } from 'vue'
import type { Channel } from '@curlytail/sdk/api'
import { BaseBadge, BaseButton, Card, DescriptionList, DisabledReason, formatWhen } from '@curlytail/pegboard'
import type { DescribedRelease } from '../types/index'
import { CHANGE_LABELS, type releaseShown } from './releaseShown'

// One release's details, beside the list: when, where it is, the app it was made for, what changed, and what to do,
// each off, saying who can, for someone who can't (`cantRestore`, `cantDeploy`).
const props = defineProps<{
  release: DescribedRelease
  shown: ReturnType<typeof releaseShown>
  doing?: string
  cantRestore?: string
  cantDeploy?: string
}>()
const emit = defineEmits<{ close: []; toChannel: [channel: Channel]; restore: [] }>()
const busyWith = (what: string) => props.doing === `${what}:${props.release.number}`

const facts = computed(() => [
  { label: 'Published', value: formatWhen(props.release.publishedAt) },
  { label: 'On', value: props.shown.live ? 'Live' : props.shown.preview ? 'Preview' : 'No channel' },
  ...(props.shown.app
    ? [
        {
          label: 'Made for',
          value: props.shown.app.other ? `${props.shown.app.made}: ${props.shown.app.installed} is installed now` : props.shown.app.made,
        },
      ]
    : []),
  { label: 'Widgets', value: String(props.release.widgets.length) },
  { label: 'Note', value: props.release.note || 'No note' },
])
</script>

<template>
  <Card variant="raised" :title="`Release ${release.number}`" as="aside" :ui="{ footer: 'release-panel-actions' }">
    <template #actions>
      <BaseButton icon="i-lucide-x" size="xs" color="neutral" variant="ghost" aria-label="Close" @click="emit('close')" />
    </template>
    <DescriptionList :items="facts" />
    <div class="release-panel-changes">
      <p class="release-panel-heading">Since the release before</p>
      <p v-if="!release.changes" class="release-panel-heading">The first release.</p>
      <p v-else-if="!shown.changes.length" class="release-panel-heading">Nothing changed.</p>
      <span v-for="change in shown.changes" :key="change.kind + change.id" class="release-panel-change">
        <code>{{ change.id }}</code>
        <BaseBadge
          :label="change.version ? `${CHANGE_LABELS[change.kind]}, v${change.version}` : CHANGE_LABELS[change.kind]"
          :color="change.kind === 'added' ? 'success' : change.kind === 'removed' ? 'error' : 'warning'"
          variant="subtle"
          size="sm"
        />
      </span>
    </div>
    <template #footer>
      <DisabledReason v-slot="{ off }" :reason="cantRestore">
        <BaseButton
          label="Restore"
          icon="i-lucide-archive-restore"
          size="sm"
          color="neutral"
          variant="ghost"
          :loading="busyWith('drafts')"
          :disabled="off || !!doing"
          @click="emit('restore')"
        />
      </DisabledReason>
      <DisabledReason v-if="!shown.preview && !shown.live" v-slot="{ off }" :reason="cantDeploy">
        <BaseButton
          label="Preview"
          icon="i-lucide-eye"
          size="sm"
          color="neutral"
          variant="soft"
          :loading="busyWith('preview')"
          :disabled="off || !!doing"
          @click="emit('toChannel', 'preview')"
        />
      </DisabledReason>
      <DisabledReason v-if="!shown.live" v-slot="{ off }" :reason="cantDeploy">
        <BaseButton
          label="Make it live"
          icon="i-lucide-radio"
          size="sm"
          color="neutral"
          :loading="busyWith('live')"
          :disabled="off || !!doing"
          @click="emit('toChannel', 'live')"
        />
      </DisabledReason>
    </template>
  </Card>
</template>

<style scoped>
.release-panel-changes {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-top: 1rem;
}
.release-panel-heading {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.release-panel-change {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.8125rem;
}
:deep(.release-panel-actions) {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.375rem;
}
</style>
