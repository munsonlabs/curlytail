<script setup lang="ts">
import { computed, ref, toRef, useTemplateRef } from 'vue'
import {
  type ChoiceGroup,
  type ChoiceItem,
  BaseButton,
  BaseDropdownMenu,
  BaseIcon,
  BaseSeparator,
  BaseSlideover,
  BaseTooltip,
  EditorChoice,
  EditorChoicesMenu,
  EditorPill,
  EditorSegmented,
  useFitLevel,
} from '@curlytail/pegboard'
import { DEVICES, type DeviceId, type DevicePlatform, WidthHandle } from '@curlytail/pegboard/devices'
import { PhonePreview } from '@curlytail/editor'
import type { Phone } from '@curlytail/editor/host'
import { CHANNELS, useFeedChoice } from './useFeedChoice'
import { PLATFORMS, ZOOMS, useFeedDevice } from './useFeedDevice'

const NOTE = 'Only a preview of the feed’s contents, not the whole app'

const props = defineProps<{ phone: Phone }>()
const open = defineModel<boolean>('open', { default: false })

const { channel, feedLabel, feedItems, app, appItems, src } = useFeedChoice(toRef(props, 'phone'))
const { deviceId, device, platform, tilted, zoom, onWhat, width, dragged, resize, release, step } = useFeedDevice()
const reload = ref(0)
const spins = ref(0)
const scale = ref(1)
const shownZoom = computed(() => `${Math.round(scale.value * 100)}%`)

const devices: ChoiceItem[] = DEVICES.map((each) => ({ value: each.id, label: `On a ${each.label}`, icon: each.icon, turned: each.landscape }))
const tilts: ChoiceItem[] = [
  { value: 'flat', label: 'Flat', icon: 'i-lucide-square' },
  { value: 'tilted', label: 'Turned in 3D', icon: 'i-lucide-rotate-3d' },
]
const zooms: ChoiceItem[] = [{ value: 'fit', label: 'Fit' }, ...ZOOMS.map((each) => ({ value: each, label: `${each * 100}%` }))]
const tilt = computed<string>({ get: () => (tilted.value ? 'tilted' : 'flat'), set: (next) => (tilted.value = next === 'tilted') })
// Folded, what's changed most stays on the pill (the release, reloading, opening it) and the rest is in one menu.
const folds = computed<ChoiceGroup[]>(() => [
  { items: devices, value: device.value.id, choose: (next) => (deviceId.value = next as DeviceId) },
  { items: PLATFORMS, value: platform.value, choose: (next) => (platform.value = next as DevicePlatform) },
  { items: tilts, value: tilt.value, choose: (next) => (tilt.value = String(next)) },
  { items: zooms, value: zoom.value, choose: (next) => (zoom.value = next as 'fit' | number) },
])

const stage = useTemplateRef<HTMLElement>('stage')
const { level: folded } = useFitLevel({ levels: 1, root: () => stage.value, selector: '[data-feed-bar]' })
</script>

<template>
  <BaseSlideover
    v-model:open="open"
    :title="phone.label"
    :description="`What readers get, on ${onWhat}.`"
    inset
    :transition="false"
    :content="{ style: { width: `${width}px` } }"
    :ui="{
      overlay: 'feed-overlay',
      content: ['feed-panel editor-bar editor-float', dragged !== undefined && 'feed-panel--dragged'].filter(Boolean).join(' '),
    }"
  >
    <template #content="{ close }">
      <div ref="stage" class="editor-stage feed-stage">
        <div class="feed-head">
          <EditorPill class="feed-title">
            <BaseIcon :name="phone.icon" class="feed-title-icon" />
            <span class="feed-title-name">{{ phone.label }}</span>
            <span class="feed-title-device">on {{ onWhat }}</span>
          </EditorPill>
          <EditorPill v-if="phone.feeds.length > 1" class="feed-pick">
            <BaseDropdownMenu :items="feedItems" :content="{ align: 'start' }">
              <BaseButton
                :label="feedLabel"
                icon="i-lucide-rss"
                trailing-icon="i-lucide-chevrons-up-down"
                size="sm"
                color="neutral"
                variant="ghost"
                class="feed-pick-button"
                aria-label="Which feed"
              />
            </BaseDropdownMenu>
          </EditorPill>
          <EditorPill v-if="phone.apps.length > 1" class="feed-pick">
            <BaseDropdownMenu :items="appItems" :content="{ align: 'start' }">
              <BaseButton
                :label="app?.name"
                icon="i-lucide-server"
                trailing-icon="i-lucide-chevrons-up-down"
                size="sm"
                color="neutral"
                variant="ghost"
                class="feed-pick-button"
                aria-label="Which app"
              />
            </BaseDropdownMenu>
          </EditorPill>
          <!-- Not focusable, so opening the panel still focuses its close button. -->
          <BaseTooltip :text="NOTE">
            <EditorPill class="feed-note">
              <BaseIcon name="i-lucide-info" class="feed-note-icon" />
              <span class="feed-unseen">{{ NOTE }}</span>
            </EditorPill>
          </BaseTooltip>
        </div>
        <EditorPill class="feed-close">
          <BaseButton icon="i-lucide-x" size="sm" color="neutral" variant="ghost" aria-label="Close" @click="close" />
        </EditorPill>

        <div class="feed-room">
          <PhonePreview
            v-if="src"
            :src="src"
            :reload="reload"
            :device="device.id"
            :platform="platform"
            :tilted="tilted"
            :zoom="zoom"
            :spin="spins"
            class="feed-phone"
            @scale="scale = $event"
          />
        </div>

        <EditorPill class="feed-controls" data-feed-bar>
          <template v-if="!folded">
            <EditorChoice v-model="deviceId" :items="devices" label="Device" />
            <BaseSeparator orientation="vertical" />
            <EditorSegmented v-model="platform" :items="PLATFORMS" label="Which platform" size="md" />
            <BaseSeparator orientation="vertical" />
            <EditorChoice v-model="tilt" :items="tilts" label="Turned" as="cycle" />
            <BaseTooltip text="Spin it again">
              <BaseButton icon="i-lucide-iteration-cw" color="neutral" variant="ghost" aria-label="Spin it again" @click="spins++" />
            </BaseTooltip>
          </template>
          <template v-if="phone.channels.preview">
            <BaseSeparator v-if="!folded" orientation="vertical" />
            <EditorSegmented v-model="channel" :items="CHANNELS" label="Which release" size="md" />
          </template>
          <template v-if="!folded">
            <BaseSeparator orientation="vertical" />
            <EditorChoice v-model="zoom" :items="zooms" label="Zoom" as="menu" :text="shownZoom" />
          </template>
          <BaseTooltip text="Reload">
            <BaseButton icon="i-lucide-rotate-cw" color="neutral" variant="ghost" aria-label="Reload" @click="reload++" />
          </BaseTooltip>
          <BaseButton v-if="!folded" label="Open" trailing-icon="i-lucide-arrow-up-right" color="neutral" :to="src" target="_blank" />
          <template v-else>
            <BaseTooltip text="Open in a tab">
              <BaseButton icon="i-lucide-arrow-up-right" color="neutral" variant="ghost" aria-label="Open in a tab" :to="src" target="_blank" />
            </BaseTooltip>
            <EditorChoicesMenu :groups="folds" label="Device, platform and zoom" icon="i-lucide-ellipsis" />
          </template>
        </EditorPill>
      </div>

      <!-- Last, so opening the panel focuses its close button, not this, whose tooltip would show every time. -->
      <BaseTooltip text="Drag to turn it on its side, or for a tablet" :content="{ side: 'left' }">
        <WidthHandle
          :width="width"
          label="The device"
          :value-text="onWhat"
          class="feed-handle"
          @update:width="resize"
          @release="release"
          @step="step"
        />
      </BaseTooltip>
    </template>
  </BaseSlideover>
</template>

<style scoped>
.feed-stage {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
}
.feed-head,
.feed-close {
  position: absolute;
  top: 0.75rem;
  z-index: 1;
}
.feed-head {
  left: 0.75rem;
  display: flex;
  gap: 0.5rem;
  max-width: calc(100% - 5rem);
}
.feed-close {
  right: 0.75rem;
}
.feed-title {
  min-width: 0;
  flex-shrink: 3;
  gap: 0.5rem;
  padding-inline: 0.625rem 0.75rem;
}
.feed-title-icon,
.feed-note-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
  color: var(--editor-text-muted);
}
.feed-title-name,
.feed-title-device {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.feed-title-name {
  flex-shrink: 0;
  font-weight: 500;
  color: var(--editor-text);
}
.feed-title-device {
  color: var(--editor-text-dimmed);
}
.feed-pick {
  min-width: 0;
  flex-shrink: 1;
}
.feed-pick-button {
  max-width: 12rem;
}
.feed-note {
  flex-shrink: 0;
  padding-inline: 0.5rem;
}
.feed-unseen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.feed-room {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 3.75rem 1rem 4.25rem;
}
.feed-phone {
  flex: 1;
}
.feed-controls {
  position: absolute;
  bottom: 0.875rem;
  left: 50%;
  z-index: 1;
  max-width: calc(100% - 1.5rem);
  overflow: hidden;
  transform: translateX(-50%);
  white-space: nowrap;
}
.feed-handle {
  position: absolute;
  top: 50%;
  left: -0.875rem;
  transform: translateY(-50%);
}
</style>

<style>
/* The panel and its menu's rows are drawn outside this component, in the page's portal. */
.feed-panel {
  inset-block: 0.75rem;
  right: 0.75rem;
  max-width: none;
  border-radius: var(--editor-radius-surface);
  transition: width 0.5s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.feed-panel--dragged {
  transition: none;
  user-select: none;
}
.feed-panel[data-state='open'] {
  animation: feed-panel-in 0.55s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.feed-panel[data-state='closed'] {
  animation: feed-panel-out 0.26s cubic-bezier(0.5, 0, 0.75, 0) forwards;
}
.feed-overlay[data-state='open'] {
  animation: feed-overlay-in 0.25s ease-out;
}
.feed-overlay[data-state='closed'] {
  animation: feed-overlay-in 0.26s ease-in reverse forwards;
}
@keyframes feed-panel-in {
  from {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes feed-panel-out {
  to {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes feed-overlay-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .feed-panel,
  .feed-overlay {
    animation: none !important;
    transition: none;
  }
}
</style>
