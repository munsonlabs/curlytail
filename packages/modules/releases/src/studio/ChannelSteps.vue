<script setup lang="ts">
import { computed } from 'vue'
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseIcon, BaseTooltip, CopyButton, DisabledReason, StatusCard, formatWhen } from '@curlytail/pegboard'
import { RELEASES_PATHS } from '../paths'
import type { OnChannel } from '../types/index'
import { type ChangedParts, draftsStage } from './live'

// The drafts on their way to readers, left to right (the drafts, Preview, Live), each with the one thing to do next.
type Shown = Partial<OnChannel> & { url: string; feed?: string }
const props = defineProps<{
  library: string
  changed: Definition[]
  parts: ChangedParts
  publishedAs?: number
  publishing?: boolean
  preview: Shown
  live: Shown
}>()
const emit = defineEmits<{ publish: []; makeLive: [release: number] }>()
const stage = computed(() => draftsStage(props.changed, props.parts, props.publishedAs))
const { access } = useHost()
const cantEdit = computed(() => access.whyNot('editor', props.library))
const cantPublish = computed(() => access.whyNotCall(`POST ${RELEASES_PATHS.releases}`, props.library))
const cantMakeLive = computed(() => access.whyNotCall(`POST ${RELEASES_PATHS.channel}`, props.library))
const onIt = (channel: Shown) => (channel.release ? `Release ${channel.release}, ${formatWhen(channel.deployedAt!)}` : undefined)
</script>

<template>
  <section class="channel-steps" aria-label="On the way to readers">
    <StatusCard name="Drafts" :title="stage.title" :detail="stage.detail" :color="stage.toPublish ? 'warning' : 'neutral'">
      <template #actions>
        <DisabledReason v-slot="{ off }" :reason="cantEdit">
          <BaseButton label="Open" size="sm" color="neutral" variant="soft" :disabled="off" :to="{ name: 'edit', params: { library } }" />
        </DisabledReason>
        <DisabledReason v-slot="{ off }" :reason="stage.toPublish ? cantPublish : undefined">
          <BaseButton label="Publish" size="sm" color="neutral" :loading="publishing" :disabled="off || !stage.toPublish" @click="emit('publish')" />
        </DisabledReason>
      </template>
    </StatusCard>
    <BaseIcon name="i-lucide-chevron-right" class="channel-steps-arrow" />
    <StatusCard
      name="Preview"
      :title="preview.release ? 'Being tried' : 'Nothing to try'"
      :detail="onIt(preview) ?? 'Publish, and the release is here to try before it’s live.'"
      :color="preview.release ? 'primary' : 'neutral'"
    >
      <template v-if="preview.release && preview.feed" #aside>
        <BaseTooltip text="See what’s on Preview in the feed">
          <BaseButton
            icon="i-lucide-arrow-up-right"
            size="xs"
            color="neutral"
            variant="ghost"
            aria-label="See what’s on Preview in the feed"
            :to="preview.feed"
            target="_blank"
          />
        </BaseTooltip>
      </template>
      <template #actions>
        <template v-if="preview.release">
          <CopyButton :text="preview.url" label="Copy URL" size="sm" />
          <DisabledReason v-slot="{ off }" :reason="preview.release === live.release ? undefined : cantMakeLive">
            <BaseButton
              label="Make it live"
              icon="i-lucide-radio"
              size="sm"
              color="neutral"
              :disabled="off || preview.release === live.release"
              @click="emit('makeLive', preview.release)"
            />
          </DisabledReason>
        </template>
        <BaseButton v-else label="Releases" size="sm" color="neutral" variant="soft" :to="{ name: 'releases', params: { library } }" />
      </template>
    </StatusCard>
    <BaseIcon name="i-lucide-chevron-right" class="channel-steps-arrow" />
    <StatusCard
      name="Live"
      :title="live.release ? 'Readers see it' : 'Nothing live yet'"
      :detail="onIt(live) ?? 'Make a release live, and apps load it.'"
      :color="live.release ? 'success' : 'neutral'"
      :halo="!!live.release"
    >
      <template v-if="live.release && live.feed" #aside>
        <BaseTooltip text="See what’s live in the feed">
          <BaseButton
            icon="i-lucide-arrow-up-right"
            size="xs"
            color="neutral"
            variant="ghost"
            aria-label="See what’s live in the feed"
            :to="live.feed"
            target="_blank"
          />
        </BaseTooltip>
      </template>
      <template v-if="live.release" #actions>
        <CopyButton :text="live.url" label="Copy URL" size="sm" />
        <BaseButton label="Releases" size="sm" color="neutral" variant="soft" :to="{ name: 'releases', params: { library } }" />
      </template>
    </StatusCard>
  </section>
</template>

<style scoped>
.channel-steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.875rem;
}
.channel-steps-arrow {
  display: none;
  width: 1rem;
  height: 1rem;
  align-self: center;
  color: var(--editor-text-dimmed);
}
@media (min-width: 64rem) {
  .channel-steps {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  }
  .channel-steps-arrow {
    display: block;
  }
}
</style>
