<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useLabels } from '../../../composables/useLabels'
import { formatColour, fromHsv, parseColour, toHsv } from '../../../utils/colour'
import type { Hsv, ChangeOptions } from '../../../types/fields'
import type { NamedSwatch } from './scripts/ColourPicker.types'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    swatches?: NamedSwatch[]
    recent?: string[]
    selected?: string
  }>(),
  {
    modelValue: '',
    swatches: () => [],
    recent: () => [],
  },
)
const emit = defineEmits<{
  pick: [value: string, options?: ChangeOptions]
}>()
const labels = useLabels()

// Where the pad and sliders sit: the value as hue, saturation and brightness, kept while dragging so a grey
// doesn't lose its hue.
const hsv = ref<Hsv>({ h: 0, s: 0, v: 1 })
const alpha = ref(1)
function readValue(value: string) {
  const rgb = parseColour(value)
  if (!rgb) return
  const next = toHsv(rgb)
  // Grey has no hue of its own: keep the one the pad was on.
  hsv.value = next.s === 0 ? { ...next, h: hsv.value.h } : next
  alpha.value = rgb.a
}
readValue(props.modelValue)
watch(() => props.modelValue, readValue)

const css = computed(() => formatColour({ ...fromHsv(hsv.value), a: alpha.value }))
const hueColour = computed(() => formatColour(fromHsv({ h: hsv.value.h, s: 1, v: 1 })))
const opaque = computed(() => formatColour(fromHsv(hsv.value)))
const hex = ref('')
watch(css, (value) => (hex.value = value), { immediate: true })

/** A drag on a pad or slider: `at(x, y)` (each 0–1) sets it; the first move records, the rest don't. */
function drag(event: PointerEvent, at: (x: number, y: number) => void) {
  const target = event.currentTarget as HTMLElement
  const box = target.getBoundingClientRect()
  let first = true
  const move = (moved: PointerEvent) => {
    at(Math.min(1, Math.max(0, (moved.clientX - box.left) / box.width)), Math.min(1, Math.max(0, (moved.clientY - box.top) / box.height)))
    emit('pick', css.value, first ? undefined : { record: false })
    first = false
  }
  target.setPointerCapture?.(event.pointerId)
  move(event)
  const up = () => {
    target.removeEventListener('pointermove', move)
    target.removeEventListener('pointerup', up)
  }
  target.addEventListener('pointermove', move)
  target.addEventListener('pointerup', up)
}
const onPad = (event: PointerEvent) => drag(event, (x, y) => (hsv.value = { ...hsv.value, s: x, v: 1 - y }))
const onHue = (event: PointerEvent) => drag(event, (x) => (hsv.value = { ...hsv.value, h: Math.min(359.9, x * 360) }))
const onAlpha = (event: PointerEvent) => drag(event, (x) => (alpha.value = Math.round(x * 100) / 100))

function typed() {
  if (!parseColour(hex.value)) {
    hex.value = css.value
    return
  }
  readValue(hex.value)
  emit('pick', css.value)
}
const isPicked = (value: string) => value === (props.selected ?? props.modelValue)
</script>

<template>
  <div class="colour-picker">
    <section v-if="swatches.length" class="colour-picker-group">
      <p class="colour-picker-label">{{ labels.colourPickerTheme }}</p>
      <div class="colour-picker-swatches">
        <BaseTooltip v-for="swatch in swatches" :key="swatch.value" :text="swatch.label ?? swatch.value" ignore-non-keyboard-focus>
          <button
            type="button"
            class="colour-picker-swatch"
            :data-chosen="isPicked(swatch.value) || undefined"
            :style="{ background: swatch.colour }"
            :aria-label="swatch.label ?? swatch.value"
            @click="emit('pick', swatch.value)"
          />
        </BaseTooltip>
      </div>
    </section>
    <section v-if="recent.length" class="colour-picker-group">
      <p class="colour-picker-label">{{ labels.colourPickerRecent }}</p>
      <div class="colour-picker-swatches">
        <button
          v-for="value in recent"
          :key="value"
          type="button"
          class="colour-picker-swatch"
          :style="{ background: value }"
          :aria-label="value"
          @click="emit('pick', value)"
        />
      </div>
    </section>

    <!-- Saturation across, brightness down, on the hue. The pads are for a pointer: the swatches and the hex field are
         how a keyboard or a screen reader picks. -->
    <div
      class="colour-picker-area"
      :style="{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueColour})` }"
      aria-hidden="true"
      @pointerdown.prevent="onPad"
    >
      <span class="colour-picker-area-knob" :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: opaque }" />
    </div>
    <div class="colour-picker-hue" aria-hidden="true" @pointerdown.prevent="onHue">
      <span class="colour-picker-bar-knob" :style="{ left: `${(hsv.h / 360) * 100}%`, background: hueColour }" />
    </div>
    <div class="colour-picker-alpha" aria-hidden="true" @pointerdown.prevent="onAlpha">
      <span class="colour-picker-alpha-fill" :style="{ background: `linear-gradient(to right, transparent, ${opaque})` }" />
      <span class="colour-picker-bar-knob" :style="{ left: `${alpha * 100}%`, background: css }" />
    </div>
    <form class="colour-picker-hex" @submit.prevent="typed">
      <span class="colour-picker-hex-swatch" :style="{ background: css }" />
      <BaseInput v-model="hex" size="xs" variant="soft" class="colour-picker-hex-input" :aria-label="labels.colour" @blur="typed" />
    </form>
  </div>
</template>

<style scoped src="./styles/ColourPicker.css"></style>
