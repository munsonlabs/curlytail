<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch, watchEffect } from 'vue'
import BaseButton from '../../../../components/base/BaseButton/BaseButton.vue'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import BaseSeparator from '../../../../components/base/BaseSeparator/BaseSeparator.vue'
import BaseSlideover from '../../../../components/base/BaseSlideover/BaseSlideover.vue'
import BaseTooltip from '../../../../components/base/BaseTooltip/BaseTooltip.vue'
import EditorChoice from '../../../../components/fields/EditorChoice/EditorChoice.vue'
import EditorChoicesMenu from '../../../../components/fields/EditorChoice/EditorChoicesMenu.vue'
import type { ChoiceItem } from '../../../../components/fields/EditorChoice/scripts/EditorChoice.types'
import type { ChoiceGroup } from '../../../../components/fields/EditorChoice/scripts/EditorChoicesMenu.types'
import EditorSegmented from '../../../../components/fields/EditorSegmented/EditorSegmented.vue'
import EditorPill from '../../../../components/shell/EditorPill/EditorPill.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import { useFitLevel } from '../../../../composables/useFitLevel'
import { type PinSide, usePins } from '../../../../composables/usePins'
import { useStored } from '../../../../composables/useStored'
import type { DeviceId, DevicePlatform } from '../../../../types/devices'
import { DEVICES } from '../../scripts/devices'
import { DEVICE_PLATFORMS, DEVICE_ZOOMS, useDeviceChoice } from '../../scripts/useDeviceChoice'
import WidthHandle from '../WidthHandle/WidthHandle.vue'
import type { DevicePanelProps, DevicePanelScreen } from './scripts/DevicePanel.types'

const props = withDefaults(defineProps<DevicePanelProps>(), { icon: 'i-lucide-smartphone', src: undefined, modal: true })
const open = defineModel<boolean>('open', { default: false })
defineSlots<{
  default(screen: DevicePanelScreen): unknown
  head?(): unknown
  release?(): unknown
}>()

const labels = useLabels()
const { deviceId, device, platform, tilted, zoom, width, dragged, resize, release, step } = useDeviceChoice(props.storageKey)
const reload = ref(0)
const spins = ref(0)
const scale = ref(1)
const shownZoom = computed(() => `${Math.round(scale.value * 100)}%`)
const onWhat = computed(() => (platform.value === 'android' ? `an Android ${device.value.label}` : `a ${device.value.label}`))

const devices = computed<ChoiceItem[]>(() =>
  DEVICES.map((each) => ({
    value: each.id,
    label: fillLabel(labels.value.devicePanelOn, { device: each.label }),
    icon: each.icon,
    turned: each.landscape,
  })),
)
const tilts = computed<ChoiceItem[]>(() => [
  { value: 'flat', label: labels.value.devicePanelFlat, icon: 'i-lucide-square' },
  { value: 'tilted', label: labels.value.devicePanelTurned, icon: 'i-lucide-rotate-3d' },
])
const zooms = computed<ChoiceItem[]>(() => [
  { value: 'fit', label: labels.value.devicePanelFit },
  ...DEVICE_ZOOMS.map((each) => ({ value: each, label: `${each * 100}%` })),
])
const tilt = computed<string>({ get: () => (tilted.value ? 'tilted' : 'flat'), set: (next) => (tilted.value = next === 'tilted') })
// Folded, what's changed most stays on the pill (the release, reloading, opening it) and the rest is in one menu.
const folds = computed<ChoiceGroup[]>(() => [
  { items: devices.value, value: device.value.id, choose: (next) => (deviceId.value = next as DeviceId) },
  { items: DEVICE_PLATFORMS, value: platform.value, choose: (next) => (platform.value = next as DevicePlatform) },
  { items: tilts.value, value: tilt.value, choose: (next) => (tilt.value = String(next)) },
  { items: zooms.value, value: zoom.value, choose: (next) => (zoom.value = next as 'fit' | number) },
])

const screen = computed<DevicePanelScreen>(() => ({
  device: device.value.id,
  platform: platform.value,
  tilted: tilted.value,
  zoom: zoom.value,
  spin: spins.value,
  reload: reload.value,
  onScale: (next) => (scale.value = next),
}))

const pins = usePins()
const pinned = useStored<PinSide | null>(`${props.storageKey}-pinned`, null)
const pinTarget = computed(() => (pins && pinned.value ? pins.target(pinned.value) : null))
watchEffect((onCleanup) => {
  const side = pinned.value
  if (pins && side && open.value) onCleanup(pins.hold(side, () => width.value))
})
onMounted(() => pins && pinned.value && (open.value = true))
watch(open, (now) => now || (pinned.value = null))
const togglePin = () => (pinned.value = pinned.value ? null : 'end')
const otherSide = () => (pinned.value = pinned.value === 'end' ? 'start' : 'end')

const stage = useTemplateRef<HTMLElement>('stage')
const { level: folded } = useFitLevel({ levels: 1, root: () => stage.value, selector: '[data-device-bar]' })
</script>

<template>
  <BaseSlideover
    v-model:open="open"
    :title="title"
    :description="`${lead}, on ${onWhat}.`"
    inset
    :side="pinned ?? 'end'"
    :to="pinTarget"
    :modal="modal && !pinned"
    :overlay="modal && !pinned"
    :dismissible="modal && !pinned"
    :transition="false"
    :content="{ style: { width: `${width}px` } }"
    :ui="{
      overlay: 'device-panel-overlay',
      content: ['device-panel editor-bar', pinned ? 'device-panel--pinned' : 'editor-float', dragged !== undefined && 'device-panel--dragged']
        .filter(Boolean)
        .join(' '),
    }"
  >
    <template #content="{ close }">
      <div ref="stage" class="editor-stage device-panel-stage">
        <div class="device-panel-head">
          <EditorPill class="device-panel-title">
            <BaseIcon :name="icon" class="device-panel-title-icon" />
            <span class="device-panel-title-name">{{ title }}</span>
            <span class="device-panel-title-device">on {{ onWhat }}</span>
          </EditorPill>
          <slot name="head" />
        </div>
        <EditorPill class="device-panel-close">
          <template v-if="pins">
            <BaseTooltip v-if="pinned" :text="labels.devicePanelOtherSide">
              <BaseButton
                icon="i-lucide-arrow-left-right"
                size="sm"
                color="neutral"
                variant="ghost"
                :aria-label="labels.devicePanelOtherSide"
                @click="otherSide"
              />
            </BaseTooltip>
            <BaseTooltip :text="pinned ? labels.devicePanelUnpin : labels.devicePanelPin">
              <BaseButton
                :icon="pinned ? 'i-lucide-pin-off' : 'i-lucide-pin'"
                size="sm"
                color="neutral"
                :variant="pinned ? 'soft' : 'ghost'"
                :aria-label="pinned ? labels.devicePanelUnpin : labels.devicePanelPin"
                :aria-pressed="!!pinned"
                @click="togglePin"
              />
            </BaseTooltip>
          </template>
          <BaseButton icon="i-lucide-x" size="sm" color="neutral" variant="ghost" :aria-label="labels.close" @click="close" />
        </EditorPill>

        <div class="device-panel-room">
          <slot v-bind="screen" />
        </div>

        <EditorPill class="device-panel-controls" data-device-bar>
          <template v-if="!folded">
            <EditorChoice v-model="deviceId" :items="devices" :label="labels.devicePanelDevice" />
            <BaseSeparator orientation="vertical" />
            <EditorSegmented v-model="platform" :items="DEVICE_PLATFORMS" :label="labels.devicePanelPlatform" size="md" />
            <BaseSeparator orientation="vertical" />
            <EditorChoice v-model="tilt" :items="tilts" :label="labels.devicePanelTurn" as="cycle" />
          </template>
          <BaseTooltip :text="labels.devicePanelSpin">
            <BaseButton icon="i-lucide-iteration-cw" color="neutral" variant="ghost" :aria-label="labels.devicePanelSpin" @click="spins++" />
          </BaseTooltip>
          <template v-if="$slots.release">
            <BaseSeparator v-if="!folded" orientation="vertical" />
            <slot name="release" />
          </template>
          <template v-if="!folded">
            <BaseSeparator orientation="vertical" />
            <EditorChoice v-model="zoom" :items="zooms" :label="labels.devicePanelZoom" as="menu" :text="shownZoom" />
          </template>
          <BaseTooltip :text="labels.devicePanelReload">
            <BaseButton icon="i-lucide-rotate-cw" color="neutral" variant="ghost" :aria-label="labels.devicePanelReload" @click="reload++" />
          </BaseTooltip>
          <template v-if="src">
            <BaseButton
              v-if="!folded"
              :label="labels.devicePanelOpen"
              trailing-icon="i-lucide-arrow-up-right"
              color="neutral"
              :to="src"
              target="_blank"
            />
            <BaseTooltip v-else :text="labels.devicePanelOpenInTab">
              <BaseButton
                icon="i-lucide-arrow-up-right"
                color="neutral"
                variant="ghost"
                :aria-label="labels.devicePanelOpenInTab"
                :to="src"
                target="_blank"
              />
            </BaseTooltip>
          </template>
          <EditorChoicesMenu v-if="folded" :groups="folds" :label="labels.devicePanelChoices" icon="i-lucide-ellipsis" />
        </EditorPill>
      </div>

      <!-- Last, so opening the panel focuses its close button, not this, whose tooltip would show every time. -->
      <BaseTooltip :text="labels.devicePanelHandleHint" :content="{ side: 'left' }">
        <WidthHandle
          :width="width"
          :side="pinned === 'start' ? 'right' : 'left'"
          :label="labels.devicePanelHandle"
          :value-text="onWhat"
          :class="['device-panel-handle', pinned === 'start' && 'device-panel-handle--right', pinned && 'device-panel-handle--pinned']"
          @update:width="resize"
          @release="release"
          @step="step"
        />
      </BaseTooltip>
    </template>
  </BaseSlideover>
</template>

<style scoped>
.device-panel-stage {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
}
.device-panel-head,
.device-panel-close {
  position: absolute;
  top: 0.75rem;
  z-index: 1;
}
.device-panel-head {
  left: 0.75rem;
  display: flex;
  gap: 0.5rem;
  max-width: calc(100% - 5rem);
}
.device-panel-close {
  right: 0.75rem;
}
.device-panel-title {
  min-width: 0;
  flex-shrink: 3;
  gap: 0.5rem;
  padding-inline: 0.625rem 0.75rem;
}
.device-panel-title-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
  color: var(--editor-text-muted);
}
.device-panel-title-name,
.device-panel-title-device {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.device-panel-title-name {
  flex-shrink: 0;
  font-weight: 500;
  color: var(--editor-text);
}
.device-panel-title-device {
  color: var(--editor-text-dimmed);
}
.device-panel-room {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 3.75rem 1rem 4.25rem;
}
.device-panel-room > :slotted(*) {
  flex: 1;
}
.device-panel-controls {
  position: absolute;
  bottom: 0.875rem;
  left: 50%;
  z-index: 1;
  max-width: calc(100% - 1.5rem);
  overflow: hidden;
  transform: translateX(-50%);
  white-space: nowrap;
}
.device-panel-handle {
  position: absolute;
  top: 50%;
  left: -0.875rem;
  transform: translateY(-50%);
}
.device-panel-handle--right {
  right: -0.875rem;
  left: auto;
}
/* Pinned, on the hairline where it meets the page, half each side of it: the edge that's dragged. */
.device-panel-handle--pinned {
  left: -0.1875rem;
}
.device-panel-handle--right.device-panel-handle--pinned {
  right: -0.1875rem;
  left: auto;
}
</style>

<style>
/* The panel and its menu's rows are drawn outside this component, in the page's portal. */
.device-panel {
  inset-block: 0.75rem;
  inset-inline: auto 0.75rem;
  max-width: none;
  border-radius: var(--editor-radius-surface);
  transition: width 0.5s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.device-panel[data-side='start'] {
  inset-inline: 0.75rem auto;
}
/* Pinned, it's part of the page rather than over it: flush to its side, square, a step into the stage, a hairline where
   it meets the page. */
.device-panel.device-panel--pinned {
  inset-block: 0;
  inset-inline: auto 0;
  border-radius: 0;
  border-inline-start: 1px solid var(--editor-border-strong);
  box-shadow: none;
}
.device-panel.device-panel--pinned[data-side='start'] {
  inset-inline: 0 auto;
  border-inline-start: none;
  border-inline-end: 1px solid var(--editor-border-strong);
}
.device-panel--pinned .device-panel-stage {
  border-radius: 0;
  background-color: color-mix(in oklab, var(--editor-stage), var(--editor-text) 4%);
}
.device-panel--dragged {
  transition: none;
  user-select: none;
}
.device-panel[data-state='open'] {
  animation: device-panel-in 0.55s cubic-bezier(0.34, 1.36, 0.64, 1);
}
.device-panel[data-state='closed'] {
  animation: device-panel-out 0.26s cubic-bezier(0.5, 0, 0.75, 0) forwards;
}
.device-panel-overlay[data-state='open'] {
  animation: device-panel-overlay-in 0.25s ease-out;
}
.device-panel-overlay[data-state='closed'] {
  animation: device-panel-overlay-in 0.26s ease-in reverse forwards;
}
@keyframes device-panel-in {
  from {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes device-panel-out {
  to {
    transform: translateX(calc(100% + 1.5rem));
  }
}
@keyframes device-panel-overlay-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .device-panel,
  .device-panel-overlay {
    animation: none !important;
    transition: none;
  }
}
</style>
