<script setup lang="ts">
import { computed, ref } from 'vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import ColorPicker from './ColorPicker.vue'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import { recentColors, rememberColor } from './scripts/recentColors'
import type { ChangeOptions } from '../../../types/fields'
import type { ColorSwatchProps } from './scripts/ColorSwatch.types'

const props = withDefaults(defineProps<ColorSwatchProps>(), {
  modelValue: '',
  swatches: () => [],
  colorOf: (value: string) => value,
  nameOf: (value: string) => value.replace(/^var\(--(.*)\)$/, '$1'),
})
const emit = defineEmits<{ 'update:modelValue': [value: string, options?: ChangeOptions] }>()
const labels = useLabels()

const named = computed(() => props.swatches.map((value) => ({ value, color: props.colorOf(value), label: props.nameOf(value) })))
const name = computed(() => props.label ?? labels.value.colorSwatch)

const picked = (value: string, options?: ChangeOptions) => emit('update:modelValue', value, options)
// The color it ends on is the one to keep, once the picker closes: not each a drag passes through.
const remember = (open?: boolean) => !open && rememberColor(props.modelValue)
const narrow = useNarrowScreen()
// Toward the canvas, from an inspector at the end of the line.
const toward = useDrawnSide('start' as const)
const sheetOpen = ref(false)
function setSheetOpen(open: boolean) {
  sheetOpen.value = open
  remember(open)
}
</script>

<template>
  <template v-if="narrow">
    <!-- What opens it is the slot's, so a tap anywhere in it does. -->
    <span class="color-swatch-opener" @click="setSheetOpen(true)">
      <slot>
        <button
          type="button"
          data-slot="swatch"
          :class="['color-swatch', ui?.swatch]"
          :style="{ background: modelValue ? colorOf(modelValue) : 'transparent' }"
          :aria-label="name"
        />
      </slot>
    </span>
    <EditorSheet :open="sheetOpen" :title="name" @update:open="setSheetOpen">
      <template #body>
        <div class="color-swatch-sheet">
          <ColorPicker :model-value="colorOf(modelValue)" :selected="modelValue" :swatches="named" :recent="recentColors" @pick="picked" />
        </div>
      </template>
    </EditorSheet>
  </template>
  <BasePopover v-else :content="{ side: toward, align: 'start', sideOffset: 8 }" @update:open="remember">
    <slot>
      <button
        type="button"
        data-slot="swatch"
        :class="['color-swatch', ui?.swatch]"
        :style="{ background: modelValue ? colorOf(modelValue) : 'transparent' }"
        :aria-label="name"
      />
    </slot>
    <template #content>
      <ColorPicker :model-value="colorOf(modelValue)" :selected="modelValue" :swatches="named" :recent="recentColors" @pick="picked" />
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/ColorSwatch.css"></style>
