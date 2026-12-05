<script setup lang="ts">
import { computed, useAttrs, useTemplateRef } from 'vue'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import type { BaseSliderProps } from './scripts/BaseSlider.types'

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<BaseSliderProps>(), { min: 0, max: 100, step: 1, color: 'primary', size: 'md', orientation: 'horizontal' })
const value = defineModel<number | number[]>()
const emit = defineEmits<{ change: [value: number | number[]] }>()
const attrs = useAttrs()

const values = computed({
  get: () => (typeof value.value === 'number' ? [value.value] : (value.value ?? [0])),
  set: (next: number[] | undefined) => (value.value = next?.length === 1 ? next[0] : next),
})
const thumbAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const thumbs = useTemplateRef<{ $el: HTMLElement }[]>('thumbs')
const el = computed(() => thumbs.value?.[0]?.$el)
const focus = (options?: FocusOptions) => el.value?.focus(options)
defineExpose({ el, focus })
const commit = (next: number[]) => emit('change', next.length === 1 ? next[0] : next)
</script>

<template>
  <SliderRoot
    v-model="values"
    :class="['base-slider', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :orientation="orientation"
    data-slot="root"
    :data-color="color"
    :data-size="size"
    @value-commit="commit"
  >
    <SliderTrack data-slot="track" :class="['base-slider-track', ui?.track]">
      <SliderRange data-slot="range" :class="['base-slider-range', ui?.range]" />
    </SliderTrack>
    <SliderThumb
      v-for="index in values.length"
      :key="index"
      ref="thumbs"
      v-bind="thumbAttrs"
      data-slot="thumb"
      :class="['base-slider-thumb', ui?.thumb]"
    />
  </SliderRoot>
</template>

<style scoped src="./styles/BaseSlider.css"></style>
