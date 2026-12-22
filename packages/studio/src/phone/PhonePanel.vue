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
import PhonePreview from './PhonePreview.vue'
import type { Phone } from '@curlytail/editor/host'
import { CHANNELS, usePageChoice } from './usePageChoice'
import { PLATFORMS, ZOOMS, usePhoneDevice } from './usePhoneDevice'

const NOTE = 'Only a preview of the app’s page, not the whole app'

const props = defineProps<{ phone: Phone }>()
const open = defineModel<boolean>('open', { default: false })

const { channel, feedLabel, feedItems, app, appItems, src } = usePageChoice(toRef(props, 'phone'))
const { deviceId, device, platform, tilted, zoom, onWhat, width, dragged, resize, release, step } = usePhoneDevice()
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
const { level: folded } = useFitLevel({ levels: 1, root: () => stage.value, selector: '[data-phone-bar]' })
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
      overlay: 'phone-overlay',
      content: ['phone-panel editor-bar editor-float', dragged !== undefined && 'phone-panel--dragged'].filter(Boolean).join(' '),
    }"
  >
    <template #content="{ close }">
      <div ref="stage" class="editor-stage phone-stage">
        <div class="phone-head">
          <EditorPill class="phone-title">
            <BaseIcon :name="phone.icon" class="phone-title-icon" />
            <span class="phone-title-name">{{ phone.label }}</span>
            <span class="phone-title-device">on {{ onWhat }}</span>
          </EditorPill>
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
        </div>
        <EditorPill class="phone-close">
          <BaseButton icon="i-lucide-x" size="sm" color="neutral" variant="ghost" aria-label="Close" @click="close" />
        </EditorPill>

        <div class="phone-room">
          <PhonePreview
            v-if="src"
            :src="src"
            :reload="reload"
            :device="device.id"
            :platform="platform"
            :tilted="tilted"
            :zoom="zoom"
            :spin="spins"
            class="phone-device"
            @scale="scale = $event"
          />
        </div>

        <EditorPill class="phone-controls" data-phone-bar>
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
          class="phone-handle"
          @update:width="resize"
          @release="release"
          @step="step"
        />
      </BaseTooltip>
    </template>
  </BaseSlideover>
</template>

<style scoped>
.phone-stage {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
}
.phone-head,
.phone-close {
  position: absolute;
  top: 0.75rem;
  z-index: 1;
}
.phone-head {
  left: 0.75rem;
  display: flex;
  gap: 0.5rem;
  max-width: calc(100% - 5rem);
}
.phone-close {
  right: 0.75rem;
}
.phone-title {
  min-width: 0;
  flex-shrink: 3;
  gap: 0.5rem;
  padding-inline: 0.625rem 0.75rem;
}
.phone-title-icon,
.phone-note-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
  color: var(--editor-text-muted);
}
.phone-title-name,
.phone-title-device {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.phone-title-name {
  flex-shrink: 0;
  font-weight: 500;
  color: var(--editor-text);
}
.phone-title-device {
  color: var(--editor-text-dimmed);
}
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
.phone-unseen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.phone-room {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 3.75rem 1rem 4.25rem;
}
.phone-device {
  flex: 1;
}
.phone-controls {
  position: absolute;
  bottom: 0.875rem;
  left: 50%;
  z-index: 1;
  max-width: calc(100% - 1.5rem);
  overflow: hidden;
  transform: translateX(-50%);
  white-space: nowrap;
}
.phone-handle {
  position: absolute;
  top: 50%;
  left: -0.875rem;
  transform: translateY(-50%);
}
</style>

<style>
/* The panel and its menu's rows are drawn outside this component, in the page's portal. */
.phone-panel {
  inset-block: 0.75rem;
  right: 0.75rem;
  max-width: none;
  border-radius: var(--editor-radius-surface);
  transition: width 0.5s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.phone-panel--dragged {
  transition: none;
  user-select: none;
}
.phone-panel[data-state='open'] {
  animation: phone-panel-in 0.55s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.phone-panel[data-state='closed'] {
  animation: phone-panel-out 0.26s cubic-bezier(0.5, 0, 0.75, 0) forwards;
}
.phone-overlay[data-state='open'] {
  animation: phone-overlay-in 0.25s ease-out;
}
.phone-overlay[data-state='closed'] {
  animation: phone-overlay-in 0.26s ease-in reverse forwards;
}
@keyframes phone-panel-in {
  from {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes phone-panel-out {
  to {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes phone-overlay-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .phone-panel,
  .phone-overlay {
    animation: none !important;
    transition: none;
  }
}
</style>
