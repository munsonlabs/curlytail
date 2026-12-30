<script setup lang="ts">
import { toRef } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseIcon, BaseTooltip, EditorPill, EditorSegmented } from '@curlytail/pegboard'
import { DevicePanel } from '@curlytail/pegboard/devices'
import PhonePreview from './PhonePreview.vue'
import type { Phone } from '@curlytail/editor/host'
import { CHANNELS, usePageChoice } from './usePageChoice'

const NOTE = 'Only a preview of the app’s page, not the whole app'

const props = defineProps<{ phone: Phone }>()
const open = defineModel<boolean>('open', { default: false })

const { channel, feedLabel, feedItems, app, appItems, src } = usePageChoice(toRef(props, 'phone'))
</script>

<template>
  <DevicePanel v-model:open="open" :title="phone.label" :icon="phone.icon" lead="What readers get" storage-key="curlytail-phone" :src="src">
    <template #head>
      <EditorPill v-if="phone.feeds.length > 1" class="phone-pick">
        <BaseDropdownMenu :items="feedItems" :content="{ align: 'start' }">
          <BaseButton
            :label="feedLabel"
            icon="i-lucide-rss"
            trailing-icon="i-lucide-chevrons-up-down"
            size="sm"
            color="neutral"
            variant="ghost"
            class="phone-pick-button"
            aria-label="Which feed"
          />
        </BaseDropdownMenu>
      </EditorPill>
      <EditorPill v-if="phone.apps.length > 1" class="phone-pick">
        <BaseDropdownMenu :items="appItems" :content="{ align: 'start' }">
          <BaseButton
            :label="app?.name"
            icon="i-lucide-server"
            trailing-icon="i-lucide-chevrons-up-down"
            size="sm"
            color="neutral"
            variant="ghost"
            class="phone-pick-button"
            aria-label="Which app"
          />
        </BaseDropdownMenu>
      </EditorPill>
      <!-- Not focusable, so opening the panel still focuses its close button. -->
      <BaseTooltip :text="NOTE">
        <EditorPill class="phone-note">
          <BaseIcon name="i-lucide-info" class="phone-note-icon" />
          <span class="phone-unseen">{{ NOTE }}</span>
        </EditorPill>
      </BaseTooltip>
    </template>
    <template v-if="phone.channels.preview" #release>
      <EditorSegmented v-model="channel" :items="CHANNELS" label="Which release" size="md" />
    </template>
    <template #default="{ device, platform, tilted, zoom, spin, reload, onScale }">
      <PhonePreview
        v-if="src"
        :src="src"
        :reload="reload"
        :device="device"
        :platform="platform"
        :tilted="tilted"
        :zoom="zoom"
        :spin="spin"
        @scale="onScale"
      />
    </template>
  </DevicePanel>
</template>

<style scoped>
.phone-pick {
  min-width: 0;
  flex-shrink: 1;
}
.phone-pick-button {
  max-width: 12rem;
}
.phone-note {
  flex-shrink: 0;
  padding-inline: 0.5rem;
}
.phone-note-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
  color: var(--editor-text-muted);
}
.phone-unseen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
