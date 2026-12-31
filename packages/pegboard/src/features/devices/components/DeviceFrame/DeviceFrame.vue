<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import { deviceOf, onPlatform, outerSize } from '../../scripts/devices'
import { useFitScale } from '../../scripts/useFitScale'
import { prefersReducedMotion } from '../../../../utils/motion'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { DeviceFrameProps } from './scripts/DeviceFrame.types'

const props = withDefaults(defineProps<DeviceFrameProps>(), {
  device: 'phone',
  platform: 'ios',
  label: '',
  zoom: 'fit',
  spin: 0,
})
const emit = defineEmits<{
  scale: [scale: number]
}>()

const labels = useLabels()
const shape = computed(() => onPlatform(deviceOf(props.device), props.platform))
const tablet = computed(() => shape.value.kind === 'tablet')
const android = computed(() => shape.value.platform === 'android')
const landscape = computed(() => !!shape.value.landscape)
const size = computed(() => outerSize(shape.value))

const stage = ref<HTMLElement>()
/** Room kept round it when it's fitted: its shadow, and space to see it's a device. */
const MARGIN = { x: 32, y: 24 }
const fit = useFitScale(stage, size, MARGIN)
/**
 * Turned in perspective, its near side comes forward, larger than it is flat: smaller by as much, so it fits the
 * room turned as it does upright.
 */
const TURNED = 0.86
const fitting = computed(() => props.zoom === 'fit')
const scale = computed(() => (fitting.value ? fit.value * (props.tilted ? TURNED : 1) : Number(props.zoom)))
watch(scale, (now) => emit('scale', now), { immediate: true })

const room = computed(() => ({ width: size.value.width * scale.value + MARGIN.x * 2, height: size.value.height * scale.value + MARGIN.y * 2 }))
// Zoomed in, the room scrolls: it starts at the middle of the device.
watch(
  () => props.zoom,
  async () => {
    await nextTick()
    const el = stage.value
    if (el) el.scrollTo({ left: (el.scrollWidth - el.clientWidth) / 2, top: (el.scrollHeight - el.clientHeight) / 2 })
  },
)

const time = ref('')
const tick = () => (time.value = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''))
tick()
useIntervalFn(tick, 15_000)

// As it first comes out, it spins in, once (over when the front's spin ends): not as it changes after. With no
// spin to end (for a reader who asked for less motion), it never started.
const moving = !prefersReducedMotion()
const arriving = ref(moving)
// Asked to spin again: off for two frames, so the browser draws it without and the animation starts over, even if
// it's still running.
watch(
  () => props.spin,
  () => {
    if (!moving) return
    arriving.value = false
    requestAnimationFrame(() => requestAnimationFrame(() => (arriving.value = true)))
  },
)

/** How thick it is: a slab, its edge in layers, each `LAYER` px behind the one before. */
const DEPTH = 12
const LAYER = 2
</script>

<template>
  <div
    ref="stage"
    data-slot="root"
    class="device-frame"
    :data-zoomed="!fitting || undefined"
    :data-tilted="tilted || undefined"
    :data-kind="shape.kind"
    :data-platform="shape.platform"
    :data-orientation="landscape ? 'landscape' : 'portrait'"
    :data-cover="cover || undefined"
    :data-arriving="arriving || undefined"
  >
    <div class="device-frame-room" :style="{ width: `${room.width}px`, height: `${room.height}px` }">
      <div
        class="device-frame-scaled"
        :style="{ width: `${size.width}px`, height: `${size.height}px`, transform: `translate(-50%, -50%) scale(${scale})` }"
      >
        <!--
          Its depth, behind it and turned as it is: the edge, layer behind layer, and its buttons. In 3D of its own, so
          the front (its screen, and a page on it that scrolls) isn't: in 3D, Chrome doesn't send the wheel into a frame.
        -->
        <div class="device-frame-slab" :style="{ borderRadius: `${shape.body.radius}px` }" aria-hidden="true">
          <span v-for="layer in DEPTH" :key="layer" class="device-frame-layer" :style="{ transform: `translateZ(${-layer * LAYER}px)` }" />
          <template v-if="tablet">
            <span class="device-frame-button" data-button="top" />
            <span class="device-frame-button" data-button="volume" />
          </template>
          <template v-else-if="android">
            <span class="device-frame-button" data-button="android-volume" />
            <span class="device-frame-button" data-button="android-power" />
          </template>
          <template v-else>
            <span class="device-frame-button" data-button="action" />
            <span class="device-frame-button" data-button="up" />
            <span class="device-frame-button" data-button="down" />
            <span class="device-frame-button" data-button="power" />
            <span class="device-frame-button" data-button="camera" />
          </template>
        </div>
        <div
          data-slot="body"
          :class="['device-frame-body', ui?.body]"
          :style="{ padding: `calc(${shape.body.bezel}px - var(--device-frame-rim))`, borderRadius: `${shape.body.radius}px` }"
          :aria-label="label || fillLabel(labels.deviceFrameLabel, { device: shape.label })"
          @animationend.self="arriving = false"
        >
          <span v-if="tablet" class="device-frame-lens" />

          <div
            data-slot="screen"
            :class="['device-frame-screen', ui?.screen]"
            :style="{
              width: `${shape.screen.width}px`,
              height: `${shape.screen.height}px`,
              borderRadius: `${shape.body.screenRadius}px`,
              clipPath: `inset(0 round ${shape.body.screenRadius}px)`,
            }"
          >
            <span v-if="!tablet && android" class="device-frame-punch" />
            <span v-else-if="!tablet" class="device-frame-island" />
            <div v-if="tablet || !landscape" data-slot="status" :class="['device-frame-status', ui?.status]">
              <!-- The time now: on a page built as HTML, the build's, until it hydrates. -->
              <span data-allow-mismatch="text">{{ time }}</span>
              <span class="device-frame-indicators">
                <span class="device-frame-signal"><i /><i /><i /><i /></span>
                <BaseIcon name="i-lucide-wifi" class="device-frame-wifi" />
                <span class="device-frame-battery"><i /></span>
              </span>
            </div>
            <div data-slot="content" :class="['device-frame-content', ui?.content]"><slot /></div>
            <span class="device-frame-home" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped src="./styles/DeviceFrame.css"></style>
