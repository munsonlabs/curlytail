<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { CanvasFrameProps } from './scripts/CanvasFrame.types'

withDefaults(defineProps<CanvasFrameProps>(), {
  focused: true,
})
const emit = defineEmits<{
  focus: []
}>()
</script>

<template>
  <figure data-slot="root" :class="['canvas-frame', ui?.root]" :data-focused="focused || undefined" :data-scheme="scheme">
    <figcaption v-if="label || icon || $slots.meta" data-slot="tag" :class="['canvas-frame-tag', ui?.tag]">
      <component
        :is="focused ? 'span' : 'button'"
        :type="focused ? undefined : 'button'"
        data-slot="label"
        :class="['canvas-frame-label', ui?.label]"
        @click="focused || emit('focus')"
      >
        <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['canvas-frame-icon', ui?.icon]" />
        <span data-slot="labelText" :class="['canvas-frame-label-text', ui?.labelText]">{{ label }}</span>
      </component>
      <span v-if="$slots.meta" data-slot="meta" :class="['canvas-frame-meta', ui?.meta]"><slot name="meta" /></span>
    </figcaption>
    <div
      data-slot="paper"
      :class="['canvas-frame-paper', scheme, ui?.paper]"
      :data-sized="width ? true : undefined"
      :style="width ? { width: `${width}px` } : undefined"
    >
      <slot />
    </div>
  </figure>
</template>

<style scoped src="./styles/CanvasFrame.css"></style>
