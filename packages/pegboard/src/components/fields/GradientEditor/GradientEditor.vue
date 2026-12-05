<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import ColourField from '../ColourField/ColourField.vue'
import EditorSegmented from '../EditorSegmented/EditorSegmented.vue'
import GradientBar from './GradientBar.vue'
import NumberField from '../NumberField/NumberField.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { colourAt, formatGradient, newGradient, openPlace, parseGradient, sortStops } from './scripts/gradient'
import type { ChangeOptions, NumberValue } from '../../../types/fields'
import type { Gradient, GradientEditorProps, GradientStop } from './scripts/GradientEditor.types'

const props = withDefaults(defineProps<GradientEditorProps>(), {
  modelValue: '',
  swatches: () => [],
  colourOf: (value: string) => value,
})
const emit = defineEmits<{ 'update:modelValue': [css: string, options?: ChangeOptions] }>()
const labels = useLabels()

const types = computed(() => [
  { value: 'linear', label: labels.value.gradientLinear },
  { value: 'radial', label: labels.value.gradientRadial },
])
const shapes = computed(() => [
  { value: 'circle', label: labels.value.gradientCircle },
  { value: 'ellipse', label: labels.value.gradientEllipse },
])
const LEADING_SHAPE = /^(circle|ellipse)\b/

const gradient = computed(() => (props.modelValue.trim() ? parseGradient(props.modelValue) : newGradient()))
const picked = ref(0)
const selected = computed(() => Math.min(picked.value, (gradient.value?.stops.length ?? 1) - 1))

/** Writes `next` as CSS, its stops in order; `followed`, a stop in it, stays selected wherever it lands. */
function write(next: Gradient, options?: ChangeOptions, followed?: GradientStop) {
  const stops = sortStops(next.stops)
  if (followed) picked.value = stops.indexOf(followed)
  emit('update:modelValue', formatGradient({ ...next, stops }), options)
}

function setStop(index: number, part: Partial<GradientStop>, options?: ChangeOptions) {
  const current = gradient.value!
  const stop = { ...current.stops[index], ...part }
  write({ ...current, stops: current.stops.map((each, at) => (at === index ? stop : each)) }, options, stop)
}
function addStop(position: number) {
  const current = gradient.value!
  const stop = { colour: colourAt(current.stops, position), position }
  write({ ...current, stops: [...current.stops, stop] }, undefined, stop)
}
function removeStop(index: number) {
  const current = gradient.value!
  if (current.stops.length <= 2) return
  picked.value = Math.max(0, index - 1)
  write({ ...current, stops: current.stops.filter((_, at) => at !== index) })
}

const shapeName = computed(() => LEADING_SHAPE.exec(gradient.value?.shape ?? '')?.[1] ?? 'ellipse')
function setShape(name: string) {
  const current = gradient.value!
  const { shape } = current
  write({ ...current, shape: LEADING_SHAPE.test(shape) ? shape.replace(LEADING_SHAPE, name) : `${name} ${shape}` })
}
const setAngle = (value: NumberValue, options?: ChangeOptions) => write({ ...gradient.value!, angle: parseFloat(String(value)) || 0 }, options)
const css = computed(
  () =>
    gradient.value &&
    formatGradient({ ...gradient.value, stops: gradient.value.stops.map((stop) => ({ ...stop, colour: props.colourOf(stop.colour) })) }),
)
</script>

<template>
  <div data-slot="root" :class="['gradient-editor', ui?.root]">
    <template v-if="gradient">
      <div class="gradient-editor-head">
        <span data-slot="preview" :class="['gradient-editor-preview', ui?.preview]" aria-hidden="true">
          <span class="gradient-editor-preview-fill" :style="{ background: css }" />
        </span>
        <EditorSegmented
          :model-value="gradient.type"
          :items="types"
          :label="labels.gradientType"
          fill
          class="gradient-editor-type"
          @update:model-value="write({ ...gradient, type: $event as Gradient['type'] })"
        />
      </div>
      <NumberField
        v-if="gradient.type === 'linear'"
        :model-value="`${gradient.angle}deg`"
        :label="labels.gradientAngle"
        :units="['deg']"
        @update:model-value="setAngle"
      />
      <EditorSegmented v-else :model-value="shapeName" :items="shapes" :label="labels.gradientShape" fill @update:model-value="setShape" />
      <GradientBar
        :stops="gradient.stops"
        :selected="selected"
        :colour-of="colourOf"
        @select="picked = $event"
        @move="(position, options) => setStop(selected, { position }, options)"
        @add="addStop"
        @remove="removeStop(selected)"
      />
      <ol data-slot="stops" :class="['gradient-editor-stops', ui?.stops]" :aria-label="labels.gradientStops">
        <li
          v-for="(stop, index) in gradient.stops"
          :key="index"
          data-slot="stop"
          :class="['gradient-editor-stop', ui?.stop]"
          :data-selected="index === selected || undefined"
          @focusin="picked = index"
          @pointerdown="picked = index"
        >
          <ColourField
            :model-value="stop.colour"
            :swatches="swatches"
            :colour-of="colourOf"
            :label="fillLabel(labels.gradientStopColour, { number: String(index + 1) })"
            @update:model-value="(colour, options) => setStop(index, { colour }, options)"
          />
          <NumberField
            :model-value="`${stop.position}%`"
            :label="labels.gradientStopAt"
            :name="fillLabel(labels.gradientStopPosition, { number: String(index + 1) })"
            :units="['%']"
            :min="0"
            :max="100"
            @update:model-value="(value, options) => setStop(index, { position: parseFloat(String(value)) || 0 }, options)"
          />
          <BaseButton
            icon="i-lucide-minus"
            size="xs"
            color="neutral"
            variant="ghost"
            :aria-label="fillLabel(labels.gradientStopRemove, { number: String(index + 1) })"
            :disabled="gradient.stops.length <= 2"
            @click="removeStop(index)"
          />
        </li>
      </ol>
      <BaseButton
        icon="i-lucide-plus"
        :label="labels.gradientStopAdd"
        size="xs"
        color="neutral"
        variant="ghost"
        class="gradient-editor-add"
        @click="addStop(openPlace(gradient.stops))"
      />
    </template>
    <template v-else>
      <p data-slot="problem" :class="['gradient-editor-problem', ui?.problem]">
        {{ labels.gradientUnreadable }} <code>{{ modelValue }}</code>
      </p>
      <BaseButton
        icon="i-lucide-rotate-ccw"
        :label="labels.startAgain"
        size="xs"
        color="neutral"
        variant="ghost"
        class="gradient-editor-add"
        @click="write(newGradient())"
      />
    </template>
  </div>
</template>

<style scoped src="./styles/GradientEditor.css"></style>
