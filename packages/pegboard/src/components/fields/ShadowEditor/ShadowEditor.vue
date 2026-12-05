<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import ShadowLayer from './ShadowLayer.vue'
import { useLabels } from '../../../composables/useLabels'
import { formatShadow, newShadowLayer, parseShadow } from './scripts/shadow'
import type { ChangeOptions } from '../../../types/fields'
import type { ShadowLayer as Layer, ShadowEditorProps } from './scripts/ShadowEditor.types'

const props = withDefaults(defineProps<ShadowEditorProps>(), {
  modelValue: '',
  units: () => ['px', 'rem', 'em'],
  swatches: () => [],
  colourOf: (value: string) => value,
})
const emit = defineEmits<{ 'update:modelValue': [css: string, options?: ChangeOptions] }>()
const labels = useLabels()

const layers = computed(() => parseShadow(props.modelValue))
const write = (next: Layer[], options?: ChangeOptions) => emit('update:modelValue', formatShadow(next), options)
const change = (index: number, layer: Layer, options?: ChangeOptions) =>
  write(
    (layers.value ?? []).map((each, at) => (at === index ? layer : each)),
    options,
  )
const remove = (index: number) => write((layers.value ?? []).filter((_, at) => at !== index))
const add = () => write([...(layers.value ?? []), newShadowLayer()])
</script>

<template>
  <div data-slot="root" :class="['shadow-editor', ui?.root]">
    <p v-if="!layers" data-slot="problem" :class="['shadow-editor-problem', ui?.problem]">
      {{ labels.shadowUnreadable }} <code>{{ modelValue }}</code>
    </p>
    <template v-else>
      <ShadowLayer
        v-for="(layer, index) in layers"
        :key="index"
        :model-value="layer"
        :number="index + 1"
        :units="units"
        :swatches="swatches"
        :colour-of="colourOf"
        @update:model-value="(next, options) => change(index, next, options)"
        @remove="remove(index)"
      />
    </template>
    <BaseButton
      :icon="layers ? 'i-lucide-plus' : 'i-lucide-rotate-ccw'"
      :label="layers ? labels.shadowAdd : labels.startAgain"
      size="xs"
      color="neutral"
      variant="ghost"
      class="shadow-editor-add"
      @click="layers ? add() : write([newShadowLayer()])"
    />
  </div>
</template>

<style scoped src="./styles/ShadowEditor.css"></style>
