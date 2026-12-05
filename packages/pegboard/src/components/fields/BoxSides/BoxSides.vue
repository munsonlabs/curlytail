<script setup lang="ts">
import { computed } from 'vue'
import SuggestInput from '../SuggestInput/SuggestInput.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { SIDES, sideChange, sidesOf } from './scripts/sides'
import type { BoxSide, BoxSidesProps, CssStyle } from './scripts/BoxSides.types'

const props = withDefaults(defineProps<BoxSidesProps>(), {
  items: () => [],
  nameOf: (value: string) => String(value).replace(/^var\(--(.*)\)$/, '$1'),
})
const style = defineModel<CssStyle>({ default: () => ({}) })
const labels = useLabels()

const margin = computed(() => sidesOf(style.value, 'margin'))
const padding = computed(() => sidesOf(style.value, 'padding'))
const valueOf = (text: string) => props.items.find((item) => props.nameOf(item) === text) ?? text
function set(property: string, side: BoxSide, text: string) {
  style.value = { ...style.value, ...sideChange(style.value, property, side, valueOf(text.trim())) }
}
</script>

<template>
  <div data-slot="root" :class="['box-sides', ui?.root]">
    <span data-slot="label" :class="['box-sides-label', ui?.label]">{{ labels.boxSidesMargin }}</span>
    <SuggestInput
      v-for="(side, index) in SIDES"
      :key="`margin-${side}`"
      :model-value="margin[index] ? nameOf(margin[index]) : ''"
      :items="items"
      placeholder="0"
      size="xs"
      variant="ghost"
      :class="['box-sides-input', `box-sides-input-${side}`, ui?.input]"
      :ui="{ base: 'box-sides-input-base' }"
      :aria-label="fillLabel(labels.boxSidesSide, { property: labels.boxSidesMargin, side })"
      @change="set('margin', side, $event)"
    />
    <div data-slot="inner" :class="['box-sides-inner', ui?.inner]">
      <span data-slot="label" :class="['box-sides-label', ui?.label]">{{ labels.boxSidesPadding }}</span>
      <SuggestInput
        v-for="(side, index) in SIDES"
        :key="`padding-${side}`"
        :model-value="padding[index] ? nameOf(padding[index]) : ''"
        :items="items"
        placeholder="0"
        size="xs"
        variant="ghost"
        :class="['box-sides-input', `box-sides-input-${side}`, ui?.input]"
        :ui="{ base: 'box-sides-input-base' }"
        :aria-label="fillLabel(labels.boxSidesSide, { property: labels.boxSidesPadding, side })"
        @change="set('padding', side, $event)"
      />
      <span data-slot="content" :class="['box-sides-content', ui?.content]" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped src="./styles/BoxSides.css"></style>
<style src="./styles/BoxSides.input.css"></style>
